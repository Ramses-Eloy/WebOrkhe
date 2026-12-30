# Arquitectura

- Astro estático en `dist/`, servido como Static Assets. Sin adaptador.
- `worker/index.js` solo atiende `/api/*` (`run_worker_first`).
- `POST /api/contacto` (JSON): `nombre`, `agencia`, `correo` obligatorios; `telefono`, `mensaje` opcionales. Responde `{ mensaje }`.
- Correo: binding `send_email` con destino fijo; remitente `formulario@web.orkhe.com`. Gratis hacia destinos verificados.
- Límite: 5 envíos por minuto e IP (binding `ratelimits`, aproximado por ubicación).
- `PUBLIC_TURNSTILE_SITE_KEY` en el build; `TURNSTILE_SECRET_KEY` como secreto del Worker.
