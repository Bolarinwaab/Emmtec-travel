# EMMTEC Global Travel & Study

A responsive website for EMMTEC Global Travel & Study, affiliated with EMMTEC Global Services PLC. The review branch contains enquiry-led study and travel journeys plus the first backend and administration-dashboard foundation.

## Website pages

- `index.html` — homepage
- `about.html` — organisation overview and values
- `study.html` — study opportunity search preferences and enquiry hand-off
- `travel.html` — flight request form and travel-service information
- `services.html` — service overview
- `contact.html` — enquiry form that opens the visitor's email application
- `privacy.html` — current static-site privacy notice
- `admin.html` — administration dashboard interface; must be protected by Cloudflare Access before use

## Current frontend functionality

- Responsive navigation and page layouts.
- Study search preference capture: destination, qualification, subject, funding, intake and English-language preference.
- Flight request capture: trip type, origin, destination, dates, passenger count and cabin.
- Search details are carried into the contact form so visitors do not need to re-enter them.
- Contact form prepares an email to `emmtecsystemsinternational@gmail.com`. The visitor must review and press Send in their own email application.

## Backend foundation added in this review branch

- `worker/index.js` — Cloudflare Worker API source with public enquiry validation and protected admin endpoints.
- `db/schema.sql` — initial D1 schema for enquiries, booking records and payment event records.
- `admin.html` and `assets/js/admin.js` — admin dashboard interface, enquiry list, filters and status updates.
- `wrangler.example.jsonc` — example Worker/D1 configuration. Copy it to `wrangler.jsonc` and replace placeholders only in the deployment environment.
- `.assetsignore` — excludes source and internal files from Cloudflare static assets.
- `docs/PLATFORM_ARCHITECTURE.md` — backend and security architecture.
- `docs/PROVIDER_ONBOARDING.md` — Nigerian airline and payment provider approval checklist.
- `docs/DEPLOYMENT_CHECKLIST.md` — Cloudflare D1 and Access deployment steps.

## Important launch limitations

- Study search is currently an enquiry workflow, not a live or exhaustive university/admissions/scholarship database.
- Flight search does not return live airline inventory, fares or seat availability.
- No airline seats are reserved and no flight payments are collected.
- No ticket is issued by this website.
- The 10% EMMTEC service markup is a proposed commercial model, not an active checkout charge.
- The backend source is committed but is not deployed or configured with a D1 database.
- The admin dashboard is not operational until Cloudflare Access, the D1 binding and Worker configuration are set up and tested.
- The public contact form remains an email hand-off; it does not yet post to the new API.
- Email hand-off depends on the visitor having an email application configured. This website does not currently store or automatically transmit enquiries.

Do not enable live checkout until the airline distribution/ticketing partner and payment provider have approved EMMTEC's Nigerian business, payment flow, settlement and refund arrangements.

## Deployment prerequisites

1. Create the Cloudflare D1 database and apply `db/schema.sql`.
2. Copy `wrangler.example.jsonc` to `wrangler.jsonc`, replace the D1 ID and Access placeholders, and configure the Worker.
3. Protect `/admin.html` and `/api/admin/*` with a named-administrator Cloudflare Access policy.
4. Configure Worker variables and the explicit administrator email allowlist.
5. Add WAF/rate-limit controls for public enquiry submissions.
6. Update the privacy notice before enabling database-backed enquiry submissions.
7. Test unauthorised admin access, public validation, database writes, filters and status changes.

See `docs/DEPLOYMENT_CHECKLIST.md` before deploying.

## Local preview

Open `index.html` in a browser or run a static server from the repository root.

## Review branch

This work is on `pre-publish-review`. Review the pages and test the form hand-offs before merging or deploying to the public production branch.

## Pre-publication checklist

- [ ] Confirm the business email inbox is active and can receive customer enquiries.
- [ ] Confirm company registration, business address, phone number and official social links.
- [ ] Approve all page wording and the affiliation statement.
- [ ] Review the privacy notice and applicable Nigerian legal disclosures.
- [ ] Create and configure the D1 database and Worker.
- [ ] Configure and test Cloudflare Access for the admin dashboard and API.
- [ ] Complete airline partner and ticketing due diligence.
- [ ] Obtain written payment-provider approval for flight-booking collections and service markup.
- [ ] Configure live study data sources and official-source verification.
- [ ] Test all forms, navigation, dates and email hand-off on desktop and mobile.
- [ ] Confirm deployment points to the reviewed branch/commit and verify the live site after deployment.

## Disclaimer

Admission, scholarship, visa, border-entry, airline availability and fare decisions are made by the relevant universities, scholarship providers, government authorities and airlines. EMMTEC must verify current terms and fees before offering a service.