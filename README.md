# FitPulse

[Public repository](https://github.com/mohitpatel1924/fitpulse-automation) · [Integration setup](docs/INTEGRATION_SETUP.md) · [Submission checklist](docs/SUBMISSION.md)

**Smarter Communication. Stronger Connections.**

Full Stack Web Development internship project for MaMo TechnoLabs LLP. A gym or yoga studio with multiple branches needs to follow up on expiring memberships and bookings without repeatedly contacting members who have opted out. FitPulse gives a single administrator a shared schedule, contact preferences and a delivery trail.

## What runs locally

- Static public site, Auth.js credentials login and a protected dashboard with light and dark themes.
- Branch and member management, membership renewals, class bookings, email and WhatsApp templates, campaigns as message groups and configurable automation rules.
- PostgreSQL queue, Inngest scheduling, consent checks, bounded retries, signed provider callbacks and channel-specific opt-out.
- Searchable history, delivery metrics, Recharts trends and CSV export.

Next.js App Router and TypeScript serve pages and route handlers. Auth.js uses JWT sessions. Prisma 7.10.1 uses the pg adapter. TanStack Query loads the admin workspace. Inngest triggers server-side delivery through Resend and Twilio. See [architecture](docs/ARCHITECTURE.md), [database](docs/DATABASE.md) and [API](docs/API.md).

## Local installation

Use Node.js 26 and npm, PostgreSQL 17 with a local role that can create schemas, and Git. Run these commands from the repository root.

```sh
npm ci
test -f .env || cp .env.example .env
pg_isready -h localhost
```

Only on a fresh installation without the target database, run `createdb -h localhost fitpulse_db`. Set `DATABASE_URL` to your local PostgreSQL URL. For local role authentication on macOS you can also set the URL for the current terminal only.

```sh
export DATABASE_URL="postgresql://$(id -un)@localhost:5432/fitpulse_db?schema=public"
```

Set `AUTH_URL` and `NEXT_PUBLIC_SITE_URL` to `http://localhost:3000` for local use. Generate an independent random `AUTH_SECRET` in a password manager, set `ADMIN_EMAIL` and store a bcrypt hash of your administrator password in `ADMIN_PASSWORD_HASH`. Escape each dollar sign as `\$` in the env file. Use 8–72 UTF-8 bytes. On macOS, with a new strong password on the clipboard, this command replaces the clipboard with the escaped hash for pasting into the env file.

```sh
pbpaste | node -e 'let s=require("fs").readFileSync(0,"utf8");if(s.length<8||Buffer.byteLength(s)>72||/[\r\n]/.test(s))process.exit(1);process.stdout.write(require("bcryptjs").hashSync(s,12).replaceAll("$",String.fromCharCode(92)+"$"))' | pbcopy
```

```sh
npx prisma validate
npx prisma generate
npx prisma migrate deploy
npx prisma migrate status
npm run seed
npm run dev
```

Visit http://localhost:3000/login. Start the local clock in a second terminal with `INNGEST_DEV=1` set in the app environment before startup.

```sh
npx --yes inngest-cli@1.60.0 dev --host 127.0.0.1 --no-discovery -u http://localhost:3000/api/inngest
```

## Sandbox setup

Use [integration setup](docs/INTEGRATION_SETUP.md) to configure [Resend](docs/RESEND_SETUP.md), [Twilio WhatsApp](docs/TWILIO_WHATSAPP_SETUP.md), [Inngest](docs/INNGEST_SETUP.md) and [signed webhooks](docs/WEBHOOK_SETUP.md). Set a public HTTPS site URL for callbacks and unsubscribe links. Keep secrets outside Git. Blank provider settings block delivery. Never enable seeded rules until test recipients and timing are reviewed.

## Verification and production build

```sh
npm run typecheck
npm run lint
npm run test
npx playwright install chromium
npm run build
npm run test:e2e
npm audit
npm audit --omit=dev
```

Run `npm start` after building for local production-mode review. Read [testing](docs/TESTING.md), [security](docs/SECURITY.md), [deployment](docs/DEPLOYMENT.md) and [troubleshooting](docs/TROUBLESHOOTING.md).

## Limitations

This is a single-admin, single-test-recipient-per-channel sandbox. The dashboard fetches a full snapshot and filters it locally. The contact page is a validation demonstration. Resend delivery and signed callbacks were verified on December 30, 2026. WhatsApp delivery still needs sandbox access and an authorized handset. The narrated walkthrough is stored locally outside Git. Dependency findings remain open. See [progress](docs/IMPLEMENTATION_PROGRESS.md) and [submission](docs/SUBMISSION.md).
