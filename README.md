# EMMTEC Global Travel & Study

A responsive website for EMMTEC Global Travel & Study, affiliated with EMMTEC Global Services PLC. The current review build introduces enquiry-led study opportunity and flight request journeys while airline, university-data and payment integrations are being evaluated.

## Website pages
- index.html — homepage
- about.html — organisation overview and values
- study.html — study opportunity search preferences and enquiry hand-off
- travel.html — flight request form and travel-service information
- services.html — service overview
- contact.html — enquiry form that opens the visitor's email application
- privacy.html — website privacy notice
- 404.html — helpful not-found page

## Current functionality
- Responsive navigation and page layouts.
- Study search preference capture: destination, qualification, subject, funding, intake and English-language preference.
- Flight request capture: trip type, origin, destination, dates, passenger count and cabin.
- Search details are carried into the contact form so visitors do not need to re-enter them.
- Contact form prepares an email to emmtecsystemsinternational@gmail.com. The visitor must review and press Send in their own email application.

## Important launch limitations
- Study search is currently an enquiry workflow, not a live or exhaustive university/admissions/scholarship database.
- Flight search does not return live airline inventory, fares or seat availability.
- No airline seats are reserved and no flight payments are collected.
- No ticket is issued by this website.
- The 10% EMMTEC service markup is a proposed commercial model, not an active checkout charge.
- Email hand-off depends on the visitor having an email application configured. This website does not store or automatically transmit enquiries.

Do not enable live checkout until the airline distribution/ticketing partner and payment provider have approved EMMTEC's Nigerian business, payment flow, settlement and refund arrangements.

## Technical direction
The recommended next architecture is a Cloudflare Worker backend with a relational database (Cloudflare D1 or an approved managed PostgreSQL service), provider integrations held server-side, and verified payment webhooks. See:
- docs/PLATFORM_ARCHITECTURE.md
- docs/PROVIDER_ONBOARDING.md

## Local preview
Open index.html in a browser or run a static server from the repository root.

## Review branch
This work is on pre-publish-review. Review the pages and test the form hand-offs before merging or deploying to the public production branch.

## Pre-publication checklist
- [ ] Confirm the business email inbox is active and can receive customer enquiries.
- [ ] Confirm company registration, business address, phone number and official social links.
- [ ] Approve all page wording and the affiliation statement.
- [ ] Verify privacy notice and applicable Nigerian legal disclosures.
- [ ] Complete airline partner and ticketing due diligence.
- [ ] Obtain written payment-provider approval for flight-booking collections and service markup.
- [ ] Configure live study data sources and official-source verification.
- [ ] Test all forms, navigation, dates and email hand-off on desktop and mobile.
- [ ] Confirm deployment points to the reviewed branch/commit and verify the live site after deployment.

## Disclaimer
Admission, scholarship, visa, border-entry, airline availability and fare decisions are made by the relevant universities, scholarship providers, government authorities and airlines. EMMTEC must verify the current terms and fees before offering a service.