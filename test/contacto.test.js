import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker from '../worker/index.js';

const valido = { nombre: 'Ana', agencia: 'Agencia Uno', correo: 'ana@example.test', 'cf-turnstile-response': 'ok' };

async function enviar(cuerpo = valido, { cabeceras = {}, limite = true, humano = true, falla = false } = {}) {
  const enviados = [];
  globalThis.fetch = async () => Response.json({ success: humano });
  const env = {
    LIMITE: { limit: async () => ({ success: limite }) },
    EMAIL: { send: async (correo) => { if (falla) throw new Error('x'); enviados.push(correo); } },
  };
  const peticion = new Request('https://web.orkhe.com/api/contacto', {
    method: 'POST',
    headers: { Origin: 'https://web.orkhe.com', 'Content-Type': 'application/json', ...cabeceras },
    body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo),
  });
  const { status } = await worker.fetch(peticion, env);
  return { status, enviados };
}

test('envia la solicitud al destino fijo', async () => {
  const { status, enviados } = await enviar({ ...valido, to: 'otro@example.test', agencia: 'A\r\nBcc: x@example.test' });
  assert.equal(status, 200);
  assert.equal(enviados[0].to, 'contacto@kosmosdev.com');
  assert.doesNotMatch(enviados[0].subject, /[\r\n]/);
});

const rechazos = [
  ['origen ajeno', 403, valido, { cabeceras: { Origin: 'https://otro.test' } }],
  ['tipo no admitido', 415, valido, { cabeceras: { 'Content-Type': 'text/plain' } }],
  ['limite superado', 429, valido, { limite: false }],
  ['cuerpo enorme', 413, { ...valido, relleno: 'x'.repeat(20_000) }],
  ['json roto', 400, '{'],
  ['json nulo', 400, 'null'],
  ['falta nombre', 400, { ...valido, nombre: ' ' }],
  ['correo invalido', 400, { ...valido, correo: 'a@b.com,c@d.com' }],
  ['tipo de campo', 400, { ...valido, mensaje: ['x'] }],
  ['turnstile rechazado', 403, valido, { humano: false }],
  ['sin token', 403, { ...valido, 'cf-turnstile-response': '' }],
  ['fallo de correo', 502, valido, { falla: true }],
];

for (const [nombre, esperado, cuerpo, opciones] of rechazos) {
  test(nombre, async () => {
    const { status, enviados } = await enviar(cuerpo, opciones);
    assert.equal(status, esperado);
    assert.equal(enviados.length, 0);
  });
}

test('el campo trampa no envia correo', async () => {
  const { status, enviados } = await enviar({ ...valido, sitio: 'spam' });
  assert.equal(status, 200);
  assert.equal(enviados.length, 0);
});
