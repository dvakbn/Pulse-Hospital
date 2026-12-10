# Pulse Hospital — demonstration assets

AI-generated illustrative doctor portraits for the hospital website design. These are fictional likenesses, not photographs of the named medical professionals. The existing production deployment is managed separately.

## Rebuild review branch

This branch adds the existing static rebuild as a **demo**, not a production booking system. The current production deployment and private repositories are out of scope. The existing illustrative images and sample records are unchanged.

- Appointment previews are invalidated on form changes. A slot must still be valid at the start and end of review, and duplicate review submissions are ignored.
- The WhatsApp page keeps the owner's original number as a labelled demo reference, not a hospital destination. The message preview clears on form changes. It doesn't send a message.
- A read-only `GET /api/booking-status` endpoint reports that real booking, SMS, and WhatsApp delivery are disabled. It accepts no patient information and persists nothing. It is not an availability or appointment API.
- Existing noindex and security headers are retained. Do not merge or route patient traffic to this demo.

### Verify locally
Run `node --test tests/booking-status.test.mjs`. To exercise the pages, install jsdom 26.1.0 in a local test workspace and run `node tests/dom-smoke.cjs` from the repository root with jsdom available in Node's module path. Serve the repo with a static web server to review the pages. Serving the API in a Vercel preview requires the standard Node.js Functions runtime.

### Clinical integration gate
The demo OTP, appointment references, and schedules are fixtures, never authorization or production availability. Before enabling appointments, use a verified staging database and approved notification sender with synthetic records. Ship server-side identity checks, booking ownership rules, request throttling, transactional slot reservations, and concurrent booking/cancellation tests. Keep service credentials server-side, and do not log names, phone numbers, OTPs, or consultation reasons. Confirm operational workflows and privacy notice with the hospital before proceeding to production.

To reverse the changes, leave this branch unmerged or revert its commit. It does not modify the default branch.
