# KASHORIA — Existing Storefront Upgrade

This project keeps the supplied production architecture:

- Customer website: static HTML, CSS and JavaScript in `netlify-site/`, deployed to Netlify.
- API: Express.js in `backend/`, deployed to Render.
- Database: MySQL, configured through the backend environment variables (Aiven in the supplied deployment notes).
- Netlify build: `node scripts/build-netlify.mjs`; publish directory: `netlify-site`.

Start with `DEPLOYMENT_GUIDE.md` for deployment and `PREMIUM_UI_UPDATE_README.md` for the current upgrade scope.

The `netlify-site/src/` Next.js files and `supabase-schema.sql` are an unused starter from an earlier experiment. They are not part of the Netlify build and the SQL is PostgreSQL, not the production MySQL schema. Do not deploy that starter or run that SQL against the production database.

No database migration is needed for the homepage and shop-filter improvements in this upgrade. The supplied project does not include a canonical MySQL schema dump or migration history, so future database feature work must first be reconciled with the live schema.

## Local setup

1. Install Node.js 20+ and run a local MySQL server. Create an empty `kashoria_dev` database and import a **local** copy of the existing KASHORIA MySQL schema/data. The ZIP does not contain that MySQL schema; `netlify-site/supabase-schema.sql` is incompatible PostgreSQL and must not be used.
2. In PowerShell, from the project folder:

   ```powershell
   Copy-Item backend/.env.example backend/.env
   Set-Location backend
   npm ci
   npm run dev
   ```

   Edit `backend/.env` for your local MySQL username and password only. The example is pointed at `127.0.0.1`; do not put production connection details in it.
3. In a second PowerShell window, from the project folder, configure the static frontend for the local API and serve it:

   ```powershell
   $env:KASHORIA_API_URL = 'http://localhost:5000'
   node scripts/build-netlify.mjs
   python -m http.server 8080 --directory netlify-site
   ```

4. Visit `http://localhost:8080`. Check the local API with `http://localhost:5000/api/health`.

The source ZIP intentionally does not contain a database dump, `.env`, hosting credentials or secrets. The homepage and filter work as static assets; database-backed flows require the local compatible schema and data before they can be exercised.
