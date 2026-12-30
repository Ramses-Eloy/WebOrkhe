# web.orkhe.com

```
cp .env.example .env
cp .dev.vars.example .dev.vars
npm ci
npm test
npm run preview
```

## Puesta en producción (en este orden)

No crear ni editar registros de `orkhe.com` a mano, ni activar Email Routing en ningún dominio.

1. Destino: panel de Cloudflare > Compute > Email Service > Email Routing > Destination Addresses > añadir `contacto@kosmosdev.com` y pulsar "Verify email address" en el correo que llega.
2. Remitente: Compute > Email Service > Email Sending > Onboard Domain > `web.orkhe.com` (subdominio, no `orkhe.com`). Antes de aceptar, comprobar que todos los registros que propone cuelgan de `web.orkhe.com`.
3. Turnstile: Add widget, dominio `web.orkhe.com`, modo Managed. Copiar la site key y la secret key.
4. Workers & Pages > Create > Import a repository > `WebOrkhe`. Nombre `orkhe-web`, rama `main`, build `npm run build`, deploy `npx wrangler deploy`. Variable de build `PUBLIC_TURNSTILE_SITE_KEY`.
5. En el Worker > Settings > Variables and Secrets: secreto `TURNSTILE_SECRET_KEY`.
6. El Custom Domain `web.orkhe.com` lo crea el despliegue (`wrangler.jsonc`). Probar el formulario.
