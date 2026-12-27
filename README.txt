VISMAYA PHOTOGRAPHY — FINAL CLOUDFLARE PAGES PACKAGE

Included:
- index.html: dark editorial homepage with five dedicated services
- explore.html: separate portfolio page with category filters
- assets/vismaya-logo.webp: cropped supplied Vismaya camera logo
- admin.html + admin.js: private admin sign-in and content editor at /admin
- functions/api: Cloudflare Pages Functions for login, logout and content API
- schema.sql: D1 database schema and initial content

DEPLOY TO CLOUDFLARE PAGES
1. Create/open a Cloudflare Pages project. Upload the contents of this folder, not the ZIP itself, using Direct Upload.
2. Important: Pages Functions need a Git-integrated Pages project or Wrangler deployment to deploy the /functions directory. For the complete admin/API, connect this folder to a GitHub repository and deploy with Cloudflare Pages (build command: leave blank; output directory: .). Direct Upload alone does not deploy Functions.
3. In Cloudflare dashboard > Workers & Pages > D1, create a database named vismaya-content.
4. Open the D1 database > Console and execute the full schema.sql file.
5. In Pages project > Settings > Functions > D1 database bindings, add binding name DB and select vismaya-content.
6. In Pages project > Settings > Variables and Secrets, add ADMIN_PASSWORD (choose a strong unique password) and ADMIN_SESSION_SECRET (a long random secret, at least 32 characters). Save and redeploy.
7. Visit https://YOUR-DOMAIN/admin to sign in and edit service descriptions and contact details.

SECURITY / CONFIGURATION
- Do not put admin passwords in HTML or JavaScript.
- Admin uses a signed, HttpOnly, Secure, SameSite=Strict cookie with an 8-hour expiry.
- Replace sample Unsplash photos with Vismaya's own portfolio images and licensed video links.
- Add the real WhatsApp number, Instagram username and email in /admin.
- The current portfolio items are sample content and should be replaced before launch.
Admin configuration update
