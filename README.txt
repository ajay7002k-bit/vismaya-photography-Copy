VISMAYA PHOTOGRAPHY — CLOUDFLARE PAGES CMS UPDATE

This package includes:
- Private /admin dashboard
- Existing D1-backed website copy and wedding package editing
- Existing R2-backed portfolio photo upload, edit and delete
- New website section manager:
  * Drag and drop built-in sections to reorder the homepage
  * Hide/show built-in sections
  * Add custom text sections
  * Delete custom sections
  * Save the section layout to Cloudflare D1
- Public pages read saved content automatically; normal content edits do not require GitHub commits.

DEPLOYMENT
1. Replace the files in the GitHub repository with the contents of this ZIP.
2. Keep the existing Cloudflare Pages project connected to that repository.
3. Confirm Pages settings still include:
   - D1 binding: DB -> vismaya-content
   - R2 binding: MEDIA -> vismaya-media
   - Secret: ADMIN_SESSION_SECRET
   - Secret: ADMIN_PASSWORD
4. Commit the update. Cloudflare Pages will deploy it.
5. Open /admin, sign in, reorder/hide/show/add sections, then click SAVE WEBSITE CHANGES.
6. Test the public homepage in a private/incognito tab.

IMPORTANT
- A code/design feature change still requires one deployment.
- Everyday content, package, gallery, and section-layout changes are saved to D1/R2 and do not require GitHub edits.
- Back up the D1 database before major changes.


PHOTO DELETION UPDATE
- Admin > Portfolio photo manager now supports selecting one, many, or all gallery photos and deleting them together.
- Uploaded photos are deleted from both Cloudflare R2 and the D1 gallery record.
- Existing starter gallery photos are imported into the admin list and can be removed from the live gallery; their remote source files are not deleted from the original image host.
- Larger selections upload in small batches to reduce request-size failures.
- Existing D1 databases are upgraded automatically with the source_url field and gallery seed marker.


DECEMBER 2026 PORTFOLIO UPDATE
- Homepage hero: supplied engagement image.
- Wedding, pre-wedding, event and portrait galleries use the supplied Vismaya images.
- Cinematic Films (section 03) is intentionally left without portfolio images until supplied.
- The first /api/media request runs a one-time gallery migration: removes old Unsplash starter records and seeds the bundled images while preserving owner-uploaded R2 photos.
- Admin categories include Homepage hero, Wedding, Pre-wedding, Cinematic films, Events and Portraits.
- After deploying this ZIP to Cloudflare Pages, confirm the existing D1 and R2 bindings and admin secret remain configured.


DECEMBER 28, 2026 — REDESIGN UPDATE
- Rebuilt the homepage around weddings first, with a photography-led hero, featured work, service list, package comparison and date-check enquiry form.
- Added Work, Weddings, About and individual portfolio preview pages. Portfolio cards now open their own preview page.
- Renamed the three existing package options by their supplied coverage differences: Wedding Essentials, Wedding Signature and Wedding Complete. Prices remain unpublished; the enquiry form collects an approximate budget.
- Added photographer/team name, base city, travel range and languages to the Admin profile fields. These are blank by default and are not invented.
- Added a WhatsApp enquiry form that opens a prefilled message only when a valid WhatsApp number is configured in Admin.
- Kept the compact logo and original image aspect ratios on public pages and Admin previews.
- Updated the old saved homepage copy to the new approved structural copy on first load while preserving package/contact values.

CONTENT REQUIRED BEFORE FINAL SIGN-OFF
1. Enter photographer/team name, home base city, travel range and languages in /admin.
2. Confirm the public WhatsApp number, email and Instagram handle in /admin. The current WhatsApp number is blank; the enquiry form will explain that until it is configured.
3. Supply clean original photographs (not collages with titles/logos baked in) for the hero and each story. The current bundled portfolio assets include designed collage artwork, so this build labels them as selected portfolio frames rather than claiming they are clean full galleries.
4. Supply 15–30 approved photographs per real wedding story, couple/client names and venue/city where permission exists, plus story descriptions and film embeds. Current source files do not contain enough individual images to build these galleries honestly.
5. Confirm package names, exact coverage, delivery timelines and whether to publish starting prices or keep budget qualification. Existing package inclusions are preserved from the current site data.
6. Add permissioned testimonials only when supplied. No testimonials, awards, wedding counts or location claims have been invented.

DEPLOYMENT
- Replace the current GitHub repository contents with this ZIP and commit.
- Keep existing Cloudflare Pages D1 binding DB, R2 binding MEDIA, and ADMIN_SESSION_SECRET / ADMIN_PASSWORD secrets.
- After deployment, open /admin, add the real profile/contact facts, then test an enquiry on mobile and desktop.
