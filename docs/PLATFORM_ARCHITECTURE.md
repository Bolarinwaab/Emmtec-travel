# EMMTEC platform architecture

## Objective and current status

The current public-facing site is a static review build. It captures study-search preferences and flight requests and hands them to the visitor's email application. It does not query live university catalogues, airline inventory, payment services or a booking system.

This milestone adds the first secure backend source, a D1 schema and a protected admin dashboard interface. It does not create Cloudflare resources or enable public database submissions until the deployment prerequisites below are completed.

## Initial architecture

- **Public website:** existing responsive HTML, CSS and JavaScript pages.
- **Application API:** Cloudflare Worker in `worker/index.js`.
- **Database:** Cloudflare D1 using `db/schema.sql`.
- **Admin interface:** `admin.html` and `assets/js/admin.js`.
- **Admin identity:** Cloudflare Access protects `/admin.html` and `/api/admin/*`; Worker independently validates Access JWT signature, issuer, audience, expiry and explicit administrator email allowlist.
- **Future airline integration:** an approved airline distribution provider plus a ticketing consolidator/issuer authorised to support EMMTEC's Nigerian business.
- **Future payments:** a Nigerian merchant payment provider with written approval for travel/airline transactions, the proposed service fee and settlement flow.

## API endpoints in the initial Worker

| Method | Path | Purpose | Access |
|---|---|---|---|
| GET | `/api/health` | Service status and disabled-feature flags | Public |
| POST | `/api/enquiries` | Store a validated enquiry | Public, once D1 is configured |
| GET | `/api/admin/summary` | Dashboard totals | Cloudflare Access + email allowlist |
| GET | `/api/admin/enquiries` | List/filter enquiries | Cloudflare Access + email allowlist |
| PATCH | `/api/admin/enquiries/:id/status` | Update enquiry status | Cloudflare Access + email allowlist |

The public enquiry endpoint validates fields and includes a honeypot field. Before production, add Cloudflare rate-limiting/WAF rules and consider Turnstile. The existing public contact form remains an email hand-off until the Worker and D1 binding are deployed and tested.

## Database

- `enquiries`: customer contact details, enquiry category, destination, message and workflow status.
- `booking_records`: future booking lifecycle and monetary ledger fields. No live booking or payment operation is implemented.
- `payment_events`: future idempotent payment webhook event log. No payment webhook is implemented.

Store monetary values as integer minor units (for example, kobo) and always retain currency. Never store raw card numbers, CVVs, payment credentials or airline-provider secrets.

## Deployment prerequisites

1. Create a Cloudflare D1 database for the intended environment.
2. Apply `db/schema.sql` to that database.
3. Copy `wrangler.example.jsonc` to `wrangler.jsonc`, replace the D1 database ID and confirm the Worker name/route.
4. Configure Worker binding `DB` to the created database.
5. Configure Worker variables:
   - `ACCESS_TEAM_DOMAIN`: Cloudflare Access team hostname, without `https://`.
   - `ACCESS_AUD`: Access application audience tag for the protected admin/API application.
   - `ADMIN_EMAILS`: comma-separated exact administrator email addresses.
   - `PUBLIC_SITE_ORIGIN`: exact HTTPS origin of the public website.
6. Create a Cloudflare Access self-hosted application covering `/admin.html` and `/api/admin/*`. Set an allow policy for named administrators only.
7. Ensure the Worker is invoked for `/api/*`; static site assets should continue to be served by Cloudflare's assets service.
8. Add WAF/rate-limit rules for `POST /api/enquiries`.
9. Test unauthorised admin requests, allowed admin access, form validation, data retention and backup/restore before launch.

Do not place secrets in GitHub, HTML, JavaScript bundles or public environment variables. Use Cloudflare Worker secrets for provider credentials. The example configuration deliberately contains a placeholder D1 ID and is not deployable until configured.

## Security and privacy

- Admin API verifies Cloudflare Access JWT signature using Cloudflare's published signing keys and checks issuer, audience, expiry and explicit email allowlist.
- The Access application must also protect the admin HTML page itself.
- Enquiry content is personal data. Publish an updated privacy notice before storing enquiries, restrict access, define retention/deletion periods and use secure backups.
- Add consent wording appropriate to the final collection purpose and obtain Nigerian privacy/legal review before public launch.
- Use parameterised SQL and safe DOM text insertion.
- Do not store payment card data.
- Configure Cloudflare rate limiting and bot protection before opening public submissions.

## Booking and commission controls

The database reserves separate fields for supplier amount, EMMTEC fee and customer payment amount. The proposed 10% fee is not enabled. Before enabling it:
- confirm partner permission to apply a markup/service fee;
- define whether 10% is calculated on base fare, fare plus taxes, or another agreed basis;
- disclose the fee and total before payment;
- confirm payment settlement and supplier remittance;
- reconcile supplier booking references, payment events, ticket status, refunds and chargebacks;
- never mark a booking ticketed until the provider confirms ticket issuance.

## Current limitations

This milestone supplies the API source, initial schema and dashboard interface. It does not create a Cloudflare D1 database, configure Cloudflare Access, deploy the Worker, or activate public form storage. Those account-level steps must be completed and tested before the dashboard becomes operational.