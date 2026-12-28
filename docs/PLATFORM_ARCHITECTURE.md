# EMMTEC platform architecture

## 1. Current phase

The current website is a static review build. It captures study-search preferences and flight requests and hands them to the visitor's email application. It does not currently query university databases, airline inventory, payment services or a booking system.

This is intentional: live data and money movement must not be simulated.

## 2. Recommended target architecture

- Web frontend: existing responsive HTML/CSS/JavaScript site, hosted on Cloudflare.
- Application API: Cloudflare Workers.
- Database: Cloudflare D1 for initial relational records, or managed PostgreSQL if operational requirements outgrow D1.
- Authentication: managed authentication with role-based access for customers and EMMTEC staff.
- File storage: Cloudflare R2 only if secure document uploads become necessary; do not collect passports or sensitive documents until access controls, retention and privacy procedures are approved.
- Airline integration: an approved flight API plus a ticketing consolidator/issuer authorised to support EMMTEC's Nigerian business.
- Payments: a Nigerian merchant account with written approval for travel/airline transactions, customer-facing markups and the chosen settlement flow.
- Notifications: transactional email provider with delivery logs and opt-in/consent controls.

## 3. Suggested API boundaries

All provider credentials must be stored as Worker secrets or in the provider's approved secret manager. Never place credentials in browser JavaScript or public GitHub files.

### Study opportunities
- GET /api/study/opportunities — search the approved university/programme catalogue.
- GET /api/study/opportunities/:id — retrieve one opportunity and its official source metadata.
- POST /api/study/enquiries — create a customer enquiry for a selected university, programme or scholarship.

Each opportunity should include provider/source, official URL, country, institution, programme, qualification level, eligibility summary, funding type, application deadline (if supplied), last-verified timestamp and a clear status. Do not present an expired or unverified scholarship as open.

### Flights
- POST /api/flights/search — search live inventory through the approved airline partner.
- POST /api/flights/price — reprice and revalidate the selected itinerary before checkout.
- POST /api/bookings/hold — create a temporary hold only if the partner supports it.
- POST /api/payments/checkout — initiate payment only after provider approval and successful fare revalidation.
- POST /api/webhooks/payments/:provider — verify signed payment webhooks.
- POST /api/bookings/confirm — confirm booking and ticket issuance through the authorised partner.
- GET /api/bookings/:reference — retrieve status for the customer/admin.

The frontend must never mark a booking confirmed based only on a browser redirect. Confirmation must come from a verified server-side response from the airline partner and ticket issuance workflow.

## 4. Booking state model

Suggested states:
1. search_requested
2. offers_returned
3. offer_selected
4. fare_revalidated
5. payment_pending
6. payment_authorised
7. booking_pending
8. ticket_issued
9. payment_captured
10. confirmed

Exception states include price_changed, payment_failed, booking_failed, ticketing_failed, refund_pending, refunded and cancelled.

If payment succeeds but ticket issuance fails, the backend must trigger the agreed void/refund/reversal process and alert staff. Never leave the customer with a false confirmation.

## 5. Commission and pricing

The proposed 10% service markup is a commercial setting, not a universal assumption. It must be explicitly approved by the airline partner and payment provider, disclosed to the customer before payment and reflected correctly on receipts.

Keep separate ledger entries for airline base fare and taxes; consolidator/booking fees; EMMTEC service fee or markup; payment processing fees; foreign-exchange costs; amount collected; amount settled to the airline/consolidator; refunds, reversals and chargebacks.

Do not label the entire markup as net profit. Reconcile actual provider costs and settlement statements.

## 6. Security and compliance controls

- Keep all API keys and webhook secrets server-side.
- Verify webhook signatures and make webhook processing idempotent.
- Use unique booking/payment references and prevent duplicate charges.
- Reprice before payment and re-check ticketing status after payment.
- Apply role-based access and audit logs to admin actions.
- Minimise customer data collection and define retention/deletion procedures.
- Use HTTPS everywhere; protect forms against abuse and spam.
- Do not store card numbers or CVV. Use the payment provider's hosted/tokenised checkout.
- Confirm Nigeria Data Protection Act obligations and relevant NCAA/payment-provider requirements with qualified advisers.

## 7. Implementation sequence

1. Review and test the current enquiry-led frontend.
2. Confirm business email, legal entity and public contact details.
3. Obtain written airline partner and payment-provider eligibility decisions.
4. Build the Worker API, database schema, authentication and admin roles.
5. Connect and validate the study-opportunity source catalogue.
6. Integrate flight search and fare revalidation in sandbox.
7. Complete payment-provider sandbox tests and webhook verification.
8. Complete ticketing, refund and reconciliation tests with the consolidator.
9. Conduct security, privacy and operational review.
10. Enable production transactions only after written approvals and end-to-end acceptance tests.