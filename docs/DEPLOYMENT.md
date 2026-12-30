# Deployment readiness

Local operation is the current target. No public release is authorized. Complete the security review, live callback checks and dependency remediation first.

For a future approved deployment, use a private staging environment, a compatible Node runtime, hosted PostgreSQL with TLS and backups, and an approved connection pool. Review the migration history before running `npx prisma migrate deploy` once in the release job. Avoid running the seed on hosted data. Build with `npm ci && npx prisma generate && npm run build`. Configure production secrets in the platform, set AUTH_URL and NEXT_PUBLIC_SITE_URL to the HTTPS origin and remove INNGEST_DEV. Configure Inngest signing and event keys and sync /api/inngest. Confirm that unsigned calls fail.

Test login, private health, cookie behavior, database timestamps, provider signatures, retries and opt-out on staging. Monitor for uncertain deliveries. Roll back application code only to a schema-compatible release. Use reviewed forward migrations for schema fixes.
