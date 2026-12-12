# KASHORIA staging preview

This directory is deployed from `codex/kashoria-staging-preview`. Netlify publishes the storefront; Render runs the Express API. The API only writes checkout orders to the Aiven staging database configured in the separate Render preview service.

`DATABASE_URL` must point to the Aiven staging database. Keep it private. Set `STORE_ORIGIN` on Render to the Netlify Deploy Preview URL. `KASHORIA_PREVIEW=true` enables idempotent schema setup and demo catalog seeding at API startup. No payment service is configured; no payments are collected. The Studio UI is a browser preview and is not production admin authentication.
