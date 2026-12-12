# KASHORIA staging preview

This directory is deployed from `codex/kashoria-staging-preview`. Netlify publishes the storefront; Render runs the Express API. The API only writes checkout orders to the Aiven staging database configured in the separate Render preview service.

## Render staging environment

Set `DATABASE_URL` on the separate Render preview API to the Aiven **staging** database connection string. Set `DATABASE_SSL_CA` to the Aiven project CA certificate PEM so the API verifies the database server certificate. Keep both values private in Render's Environment settings; do not commit them or paste them in chat. `KASHORIA_PREVIEW=true` enables idempotent schema setup and demo catalog seeding at API startup.

No payment service is configured; no payments are collected. The Studio UI is a browser preview and is not production admin authentication. The production Netlify build and Render API are unchanged unless this pull request is merged.
