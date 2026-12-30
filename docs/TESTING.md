# Verification

Use a local DATABASE_URL pointed at fitpulse_db. The runner selects the separate fitpulse_qa schema, applies migrations there and creates isolated fixtures. It never resets the public schema. The browser runner generates temporary administrator credentials and starts a production server bound to loopback on 3197. It seeds the QA schema. QA rows persist between runs.

```sh
npx prisma format
npx prisma validate
npx prisma migrate status
npx prisma generate
npm run typecheck
npm run lint
npm run test
npx playwright install chromium
npm run build
npm run test:e2e
npm audit
npm audit --omit=dev
```

Vitest uses real PostgreSQL transactions and mocked outbound delivery. Tests cover relational writes, rollback, uniqueness, UTC conversion, rendering, authentication of signed fixtures, STOP, idempotency, retries, consent and duplicate workers. Playwright checks public metadata, administrator navigation, form writes, schedule creation, unsubscribe and logout. `QA_RECORD=1 npm run test:e2e` slows browser actions. Videos in test-results are temporary and ignored by Git. Only share reviewed, redacted footage.

For a live local clock test, run Inngest with outbound keys unset. Schedule a fictional opted-in address ending in .invalid. Verify the job stops at the sandbox gate. Never confuse this result with live delivery.
