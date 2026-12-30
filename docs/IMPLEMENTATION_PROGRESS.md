# FitPulse implementation

Initial inspection found a migrated database, protected shell, marketing pages and demo metrics. No provider credentials or tests were present.

1. Verify migrations and seed disabled sandbox workflows twice
2. Add protected management transactions and template validation
3. Gate Resend and Twilio SDK calls by sandbox recipient and consent check
4. Schedule automation rules and atomically claim due work through Inngest
5. Verify provider callbacks and process channel opt outs transactionally
6. Connect dashboard navigation to live management forms and delivery analytics
7. Verify UTC scheduling, signed callbacks and isolated browser journeys
8. Local handoff prepared. Live verification and publishing remain open.

## Verification checkpoint · 30 December 2026

| Scope | Evidence | Remaining work |
| --- | --- | --- |
| 5.11–5.14 | Public schema up to date with two migrations. Prisma Client generated. Seed run twice. Isolated CRUD and UTC regression tests passed. | Set DATABASE_URL persistently or export it per shell. |
| 6–7 | Browser journey created branch, member and active template, previewed variables and granted email consent. | Additional edit and archive combinations need manual QA. |
| 8–9 | Provider SDK boundaries exercised with mocks. Credentials absent. | Verify authorized live delivery and approved content. |
| 10–11 | Local Inngest 1.60.0 registered two functions. Minute timer published a due event. One claim ended CANCELLED / SUPPRESSED without consent. Vitest verified welcome reconciliation and deduplication. | Exercise all time offsets with authorized accounts. |
| 12–14 | Signature fixtures, duplicate callbacks, ordering, STOP, retries, concurrent claims and unsubscribe passed. | Live signed callback round trips and uncertain-outcome reconciliation in provider dashboards. |
| 15–17 | Real snapshot metrics, sample navigation at desktop and mobile, static public routes, login, logout and private access checks. TypeScript, lint, 10 Vitest tests, 2 Playwright journeys and production build passed. | Full accessibility and production security review. Both audits report six high findings. |
| 18–20 | Local SDK, database, clock and QA recordings ready. Setup docs and local commits prepared. | Live sandbox evidence, narrated recording and approved publication. |

Local recording files are recordings/fitpulse-admin-qa.webm and recordings/fitpulse-public-qa.webm. They are excluded from version control. The local clock and test servers were stopped. The public schema had two fictional members, no granted consent and no provider attempts during verification. No live messages, deployments or remote Git changes were made.
