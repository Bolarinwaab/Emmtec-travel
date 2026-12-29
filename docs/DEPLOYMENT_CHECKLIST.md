# Cloudflare backend deployment checklist

This checklist is for an administrator with access to EMMTEC's Cloudflare account. Do not deploy the example configuration unchanged.

## 1. Create D1

1. In Cloudflare, create a D1 database named `emmtec-prod` (or choose a suitable environment-specific name).
2. Record its database ID.
3. Apply `db/schema.sql` to the database using Wrangler or the D1 console.
4. Confirm the `enquiries`, `booking_records` and `payment_events` tables and indexes exist.

## 2. Configure Worker

1. Copy `wrangler.example.jsonc` to `wrangler.jsonc`.
2. Replace the D1 database ID and all `REPLACE_...` values.
3. Set `PUBLIC_SITE_ORIGIN` to the exact deployed HTTPS website origin.
4. Set `ACCESS_TEAM_DOMAIN` to the Cloudflare Access team domain only (no protocol).
5. Set `ACCESS_AUD` to the audience tag for the admin/API Access application.
6. Set `ADMIN_EMAILS` to the exact authorised administrator email address(es).
7. Store any future provider credentials as Worker secrets, not in `vars` or Git.

## 3. Configure Cloudflare Access

Create a self-hosted Access application for the deployed hostname with path protection for:
- `/admin.html`
- `/api/admin/*`

Create an allow policy for named EMMTEC administrators only. Do not use an allow-all policy. Copy the application's audience tag into `ACCESS_AUD`. The Worker independently verifies the Access JWT and email allowlist for admin API calls.

## 4. Deploy and test

Deploy from a controlled environment after configuration. Test:
- `GET /api/health` returns the API status.
- `GET /api/admin/summary` without Access credentials returns HTTP 401.
- An unauthorised email cannot access the admin API.
- An authorised administrator can open `/admin.html` and load the dashboard.
- Public enquiry submission validates required fields and stores a record.
- Admin filters and status updates work.
- Rate limiting and bot protection are active on public enquiry submission.
- No SQL, source code, credentials or internal documentation are publicly served.

## 5. Enable form submission only after testing

The existing public contact form currently opens the visitor's email application. Do not change it to post to `/api/enquiries` until:
- D1 is configured and tested;
- the privacy notice and consent text have been updated;
- retention and deletion procedures are approved;
- abuse controls are enabled;
- EMMTEC confirms the customer-support process.

## 6. Production restrictions

The current Worker has no airline search, payment checkout, payment webhook or ticket issuance integration. Do not advertise live flight booking or collect flight payments. These functions require approved providers, signed contracts and end-to-end testing.
