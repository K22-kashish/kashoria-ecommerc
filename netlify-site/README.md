# KASHORIA customer storefront

The production storefront in this folder is the static HTML/CSS/JavaScript site. Netlify publishes this directory after the repository-root `scripts/build-netlify.mjs` writes `js/config.js` from `KASHORIA_API_URL`.

The `src/` directory, `next.config.ts` and `supabase-schema.sql` are leftover Next.js/Supabase starter files and are not used by the configured build. `supabase-schema.sql` creates PostgreSQL objects and must not be applied to the MySQL database used by `backend/`.

For the supported deployment, use the repository-root `DEPLOYMENT_GUIDE.md` and set `KASHORIA_API_URL` in Netlify. The API remains the Express/MySQL service in `../backend/`.
