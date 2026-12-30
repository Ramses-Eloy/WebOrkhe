# Web pública de Orkhe

## Qué es
Web de captación de https://web.orkhe.com para Orkhe, sistema para corredores de seguros en Panamá (Kosmos Development). Objetivo: pedir una demostración. La app vive en https://orkhe.com y no se toca.

## Stack
Astro estático + un Worker (`worker/index.js`) para `/api/contacto`, en Cloudflare Workers con Static Assets. Turnstile y Cloudflare Email Sending.

## Comandos
- Dev: `npm run dev` (sin API). Con API: `npm run preview`.
- Test: `npm test`. Build: `npm run build`.
- Deploy automático desde `main` (Workers Builds): push a `main` es producción y requiere confirmación.

Documentos: `features/PRD.md`, `features/design_system.md`, `features/architecture.md`.

## Datos sensibles
Nombre, correo y teléfono del formulario: se envían por correo, no se guardan ni se registran. Secreto: `TURNSTILE_SECRET_KEY` (Cloudflare). El repo es público.

## Modelo de amenazas
Tipo E. Bots de spam contra el formulario: origen y tipo de contenido, límite por IP, tope de tamaño, campo trampa, Turnstile y destinatario fijo (`worker/index.js`, `wrangler.jsonc`). Cabeceras y CSP en `public/_headers`.

## Reglas
- No inventar clientes, cifras, precios, certificaciones, plazos ni datos de contacto.
- No ofrecer facturación fiscal DGI, app móvil ni conexión con aseguradoras o WhatsApp.
- Publicar solo las capturas en uso. No publicar teléfono ni correo fuera del aviso de privacidad.
- Sin estilos ni scripts en línea: la CSP los bloquea.

## Pendiente
Alta en Cloudflare según README.md (destino, remitente, Turnstile, Workers Builds). Aviso de privacidad aprobado; responsable: Kosmos Development.
