const DESTINO = 'contacto@kosmosdev.com';
const REMITENTE = 'formulario@web.orkhe.com';
const CORREO = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;
const CAMPOS = { nombre: 100, agencia: 120, correo: 200, telefono: 30, mensaje: 2000 };
const OBLIGATORIOS = ['nombre', 'agencia', 'correo'];
const MAX_BYTES = 10_000;

const responder = (status, mensaje) =>
  Response.json({ mensaje }, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

const linea = (texto) => texto.replace(/[\r\n\t]+/g, ' ');

function leerCampos(cuerpo) {
  const campos = {};
  for (const [campo, maximo] of Object.entries(CAMPOS)) {
    const valor = cuerpo[campo] ?? '';
    if (typeof valor !== 'string' || valor.length > maximo) return null;
    campos[campo] = valor.trim();
  }
  if (OBLIGATORIOS.some((campo) => !campos[campo]) || !CORREO.test(campos.correo)) return null;
  return campos;
}

async function esHumano(token, ip, secreto) {
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  const respuesta = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret: secreto, response: token, remoteip: ip }),
  });
  return (await respuesta.json()).success === true;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/contacto') return responder(404, 'No encontrado.');
    if (request.method !== 'POST') return responder(405, 'Método no permitido.');
    if (request.headers.get('Origin') !== url.origin) return responder(403, 'Solicitud no permitida.');
    if (!request.headers.get('Content-Type')?.startsWith('application/json')) return responder(415, 'Formato no admitido.');

    const ip = request.headers.get('CF-Connecting-IP') ?? '';
    if (!(await env.LIMITE.limit({ key: ip })).success) return responder(429, 'Demasiados intentos. Espera un minuto.');

    const crudo = await request.arrayBuffer();
    if (crudo.byteLength > MAX_BYTES) return responder(413, 'El mensaje es demasiado largo.');

    let cuerpo;
    try {
      cuerpo = JSON.parse(new TextDecoder().decode(crudo));
    } catch {
      return responder(400, 'Revisa los datos del formulario.');
    }
    const campos = cuerpo && leerCampos(cuerpo);
    if (!campos) return responder(400, 'Revisa los datos del formulario.');
    if (cuerpo.sitio) return responder(200, 'Recibimos tu solicitud.');

    try {
      if (!(await esHumano(cuerpo['cf-turnstile-response'], ip, env.TURNSTILE_SECRET_KEY)))
        return responder(403, 'No pudimos verificar que eres una persona. Inténtalo de nuevo.');

      await env.EMAIL.send({
        from: REMITENTE,
        to: DESTINO,
        replyTo: campos.correo,
        subject: linea(`Demostración de Orkhe: ${campos.agencia}`),
        text: [
          `Nombre: ${linea(campos.nombre)}`,
          `Agencia: ${linea(campos.agencia)}`,
          `Correo: ${campos.correo}`,
          `Teléfono: ${linea(campos.telefono) || 'sin indicar'}`,
          '',
          campos.mensaje,
        ].join('\n'),
      });
    } catch (error) {
      console.error('contacto', error.code ?? error.name);
      return responder(502, 'No pudimos enviar tu solicitud. Inténtalo más tarde.');
    }
    return responder(200, 'Recibimos tu solicitud. Te escribiremos al correo que indicaste.');
  },
};
