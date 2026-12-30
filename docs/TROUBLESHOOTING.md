# Troubleshooting

| Symptom | Check |
| --- | --- |
| Empty connection URL | Prisma loads .env through dotenv. Export DATABASE_URL in the same terminal or configure it locally. |
| Database unreachable | Run pg_isready and npx prisma migrate status. Check the role, database and schema. Never reset on drift. |
| Login rejected | Confirm ADMIN_EMAIL, escaped bcrypt hash, AUTH_URL origin, secret and the process login limit. Restart after changes. |
| Admin write rejected | Use the configured origin and check duplicate codes, contact format, template fields and current consent. |
| No due jobs | Verify the local clock and app are both running. Check active rules, schedule time, offset, branch and member status. |
| SANDBOX_BLOCKED | Review HTTPS, sender, exact allowlisted contact, webhook settings and WhatsApp Content SID. Create a fresh authorized test after correcting configuration. |
| SUPPRESSED | Check consent, edited templates, cancelled bookings, replaced plans and disabled rules. |
| UNCERTAIN | Compare provider records using time, recipient and available IDs. Do not resend if acceptance cannot be ruled out. |
| Callback 403 | Verify external URL, signature secret, raw request bytes and system time. |
| Callback 503 | Check provider retries, database health and whether the provider message ID exists locally. |
| E2E server fails | Build first, install Chromium and free port 3197. Check local schema creation permissions. |
