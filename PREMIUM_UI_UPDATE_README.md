# KASHORIA homepage upgrade

This upgrade is additive to the supplied static storefront and Express/MySQL API.

## Homepage improvements

- Editorial hero with a handmade product collage and responsive layout.
- Shop-by-category and existing product grid, search, cart and wishlist remain in place.
- Gift budget cards link to the existing shop with its maximum-price filter prefilled; visible item counts are calculated from the current catalog.
- Handmade story, gift-building/custom-order/bulk-enquiry links and an Instagram image strip.
- More complete footer with shopping, support and story links.
- Fixed the Rose-Gajra homepage card so it uses the matching category and product slug.

Styles and the small homepage enhancement script are isolated in `netlify-site/css/home-premium.css` and `netlify-site/js/home-premium.js`.

## Database and feature scope

This homepage/shop update adds no database objects. Existing gift-builder, custom-order, coupon, product-colour and order functionality remains part of the supplied project; this update does not implement the full loyalty, referrals, bundle pricing, recovery marketing or corporate enquiry administration described in the larger product brief.

The archive contains a PostgreSQL/Supabase starter schema that does not match the deployed MySQL backend. See the root `README.md`; do not use that file for the production database. The archive also lacks a canonical MySQL schema/migration history, so no production database changes were made.

## Deploy

Follow `DEPLOYMENT_GUIDE.md`. Netlify uses the existing build command and publishes `netlify-site`; Render continues to run `backend/` against the configured MySQL database. Do not replace deployment settings with the unused Next.js/Supabase starter.
