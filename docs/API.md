# HTTP interface

The Auth.js handlers live at `/api/auth/[...nextauth]`. Sign in through `/login`. Admin endpoints require an administrator JWT cookie. GET requests to `/api/admin/profile`, `/api/admin/health` and `/api/admin/workspace` return the administrator profile, database availability and workspace snapshot respectively. Health returns 503 on a connection failure.

POST `/api/admin/workspace` accepts same-origin JSON. Use the exact AUTH_URL origin. Responses include an entity id or an error. Never retry a send with a different key just because the browser timed out.

| action | inputs |
| --- | --- |
| branch | optional id, code, name, address, email, phone, timeZone, active |
| member | optional id, code, firstName, lastName, branchId, email, phone, status |
| template | optional id, name, channel, status, subject, body, providerTemplateId |
| consent | memberId, channel, contact, granted |
| plan | memberId, planName, price in INR, expiresAt |
| class | branchId, name, instructorName, capacity, startsAt, endsAt |
| book | sessionId, memberId |
| cancelBooking, cancelClass, cancel, retry | id |
| campaign | name, branchId, templateId |
| rule | id, enabled, templateId, offsetMinutes |
| schedule, send | memberId, templateId, UUID key, optional campaignId and bookingId, scheduledAt for schedule |
| reschedule | id, scheduledAt |

Supply UTC ISO timestamps. Use empty strings for blank profile inputs. The server validates commands with Zod. Authorization errors return 401, invalid origins 403, invalid commands 400 and throttling 429. Send results distinguish provider acceptance from delivery.

Inngest handles GET, PUT and POST at `/api/inngest`. Signed POST callbacks use `/api/hooks/resend` and `/api/hooks/twilio`. GET `/unsubscribe/[token]` only renders a confirmation. The form's server action performs the update.
