# FitPulse sandbox integration

## Local installation

1. Install Node 26, npm, Git, PostgreSQL 17 and ngrok. Use a PostgreSQL role with schema creation rights on your own development database. Clone the repository and enter its root. Follow the [installation commands and password hash example](../README.md#local-installation). Run `npm ci` and copy `.env.example` to `.env` only for a new checkout. Restrict the file with `chmod 600 .env`.
2. Run `pg_isready -h localhost`. Create fitpulse_db only if absent. Set DATABASE_URL to the local database with schema public. Prisma reads it through prisma.config.ts. No DIRECT_URL is required. Run `npx prisma validate`, `npx prisma generate` and `npx prisma migrate status`. On a fresh empty database apply the reviewed SQL with `npx prisma migrate deploy`. Stop on drift or conflicting history. Check status again. Run `npm run seed` on a new development database for fictional examples and disabled rules.
3. Set AUTH_URL to http://localhost:3000, ADMIN_EMAIL to your administrator address, ADMIN_PASSWORD_HASH to the escaped bcrypt hash and AUTH_SECRET to a strong, unique random secret. Keep one definition of each key. Check shell exports, .env.development.local, .env.local and .env.development if Next.js disagrees with dotenv. Skipping the bcrypt dollar escapes breaks login.
4. Set INNGEST_DEV=1 for local development. Start the restricted [ngrok tunnel](WEBHOOK_SETUP.md). Set NEXT_PUBLIC_SITE_URL to its HTTPS origin. Restart with `npm run dev -- -H 127.0.0.1` after environment edits. Rebuild for production mode. Sign in at http://localhost:3000/login and open Integrations. Readiness checks local settings only. Start the [private Inngest server](INNGEST_SETUP.md) and check both functions.

## Provider accounts

5. Follow [Resend setup](RESEND_SETUP.md). For a restricted account, use the permitted account recipient and onboarding@resend.dev where supported. Add the signing secret issued for this endpoint. Save the five email events and check recent attempts for HTTP 200. A rejected unsigned probe should return 403.
6. Follow [Twilio setup](TWILIO_WHATSAPP_SETUP.md). Join with the test handset. Confirm the displayed sender, authorized recipient and approved template. Use the same external URL for incoming messages and delivery callbacks. Missing access to the Sandbox page or a 401 on account resources requires help from the account owner. Email testing can proceed independently.

## One authorized delivery

7. Use an active branch and an existing, authorized member where possible. Under Consent, grant only the channel explicitly approved for the current address or phone. Editing a contact revokes its previous permission. Never re-enable a withdrawn grant for a demonstration.
8. In Templates create a unique EMAIL template named Studio welcome with subject Welcome to {{branchName}} and body Hi {{firstName}}, welcome to {{branchName}}. Preview and activate. An unsubscribe link is appended automatically. A WhatsApp template requires an approved HX identifier and variables in the approved order. Leave membership and class fields blank for a simple greeting.
9. Check Messages, Scheduled, Failed and the provider history for prior sends. With permission for one delivery, choose Scheduled, the member and active template. Pick a time a few minutes ahead in browser local time. Save once. **Do not also click Test delivery.** The latter dispatches immediately. A scheduling warning means the job exists but delivery prerequisites are missing.
10. In Inngest, follow the minute schedule and dispatch runs. Check the attempt, provider ID and SENT state. Compare the provider history with the signed callback and DELIVERED row. Delivery describes acceptance by the recipient server. If uncertain, stop and reconcile privately.
11. With permission, open the received email link. GET is read-only. Confirm once and check that another schedule is rejected. Check that the other channel is unchanged. For WhatsApp use STOP from the joined phone. Keep tokens, contact details and provider payloads out of recordings.
12. Run [isolated tests](TESTING.md) for rate limits, interruptions and rejected callbacks. Never provoke retries with a real recipient. See [troubleshooting](TROUBLESHOOTING.md) and [security](SECURITY.md) before any broader use.
