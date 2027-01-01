<div align="center">
  <img src="docs/screenshots/fitpulse-banner.svg" width="100%" alt="FitPulse member communication" />
  <h1>FitPulse</h1>
  <strong>Smarter Communication. Stronger Connections.</strong>
  <p>Email and WhatsApp automation for gyms and yoga studios</p>
  <p>
    <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-121212?logo=nextdotjs&amp;logoColor=white" />
    <img alt="React 19" src="https://img.shields.io/badge/React-19-1C211E?logo=react" />
    <img alt="TypeScript 5" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&amp;logoColor=white" />
    <img alt="PostgreSQL 17" src="https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&amp;logoColor=white" />
    <img alt="Prisma 7.10.1" src="https://img.shields.io/badge/Prisma-7.10.1-14532D?logo=prisma&amp;logoColor=white" />
  </p>
  <p>
    <a href="https://github.com/mohitpatel1924/fitpulse-automation/commits/main/"><img alt="Last commit on main" src="https://img.shields.io/github/last-commit/mohitpatel1924/fitpulse-automation/main?color=228B22&amp;logo=github" /></a>
    <a href="docs/TESTING.md"><img alt="Last local run, 28 tests passed" src="https://img.shields.io/badge/local_tests-28_passed-14532D?logo=vitest" /></a>
    <a href="docs/RESEND_SETUP.md"><img alt="Resend delivery verified" src="https://img.shields.io/badge/Resend-delivered-228B22?logo=resend" /></a>
    <a href="docs/TWILIO_WHATSAPP_SETUP.md"><img alt="WhatsApp live verification pending" src="https://img.shields.io/badge/WhatsApp-live_pending-DC143C?logo=whatsapp&amp;logoColor=white" /></a>
  </p>
  <a href="#product-tour">Product tour</a> · <a href="#demo">Demo</a> · <a href="docs/INTEGRATION_SETUP.md">Integration guide</a> · <a href="docs/SUBMISSION.md">Submission checklist</a>
</div>

## Overview

A member books a class, changes their mind and cancels. A reminder is already in the queue. **Should the studio still send it?** FitPulse cancels pending reminders and checks the booking again before dispatch. The same principle applies when a member renews a plan, changes their contact details or withdraws consent.

Built for a **Full Stack Web Development internship at MaMo TechnoLabs LLP**, FitPulse gives one administrator a shared workspace across branches. The objectives are to reduce manual follow-ups, respect each member’s channel preferences and make every delivery attempt traceable.

| Integration | Evidence |
| --- | --- |
| **Resend email** | A scheduled welcome email passed through Inngest on December 30, 2026. The provider ID, signed delivery event and independent Resend lookup matched. Unsubscribe blocked subsequent scheduling. |
| **Twilio WhatsApp Sandbox** | Local tests cover content mapping, signed callbacks and STOP. Live delivery awaits account access, a joined recipient, an approved template and explicit consent. |
| **Inngest** | The local minute scheduler and dispatcher ran the verified email job. Automated tests exercise competing workers and interrupted attempts. |

**Contents** · [Overview](#overview) · [Features](#features) · [Screenshots](#product-tour) · [Demo](#demo) · [Stack](#technology-stack) · [Architecture](#architecture) · [Workflow](#delivery-workflow) · [Database](#database) · [Structure](#project-structure) · [Installation](#local-installation) · [Environment](#environment) · [Integrations](#sandbox-setup) · [API](#http-api) · [Security](#security-and-recovery) · [Tests](#verification-and-production-build) · [Roadmap](#limitations-and-next-steps) · [Docs](#documentation) · [Developer](#developer)

## Features

| Studio task | How FitPulse handles it |
| --- | --- |
| Welcome a member | Schedule a greeting and timed follow-ups. A basic welcome template needs no plan or booking. |
| Manage renewals | Store plan prices and expiry dates, trigger reminders before expiry and suppress obsolete notices after renewal. |
| Coordinate classes | Manage instructors, capacity and bookings. Prevent duplicate bookings and handle class or individual cancellations. |
| Write once, personalize per member | Preview named variables such as `{{firstName}}` and `{{branchName}}`. Validate email subjects and map WhatsApp variables to approved content slots. |
| Control delivery | Group messages in campaigns, schedule or cancel individual jobs and review attempts, errors and signed receipts. |
| Review activity | Filter by channel, date or status, inspect delivery trends, export CSV and review administrator activity. |

## Product tour

Playwright captured these views from the running application. **The dashboards show fictional QA data filtered to delivered emails.** The home page includes its own illustrative preview.

| Dashboard · Dark | Dashboard · Light |
| --- | --- |
| [![Dark dashboard with delivery filters and a scheduled-date chart](docs/screenshots/dashboard-dark.png)](docs/screenshots/dashboard-dark.png) | [![Light dashboard with the same email delivery filters](docs/screenshots/dashboard-light.png)](docs/screenshots/dashboard-light.png) |
| **Template editor** | **Automation rules** |
| [![Welcome email draft and live variable preview](docs/screenshots/editor.png)](docs/screenshots/editor.png) | [![Renewal and class reminders with configurable offsets](docs/screenshots/workflows.png)](docs/screenshots/workflows.png) |

<details>
<summary>View the public home page</summary>

![FitPulse public home page with its communication centre preview](docs/screenshots/home.png)

</details>

## Demo

The **6 min 37 sec** narrated walkthrough combines the browser workflow with a redacted report of a real Resend delivery. Jump to **03:39** for provider evidence, **04:26** for unsubscribe or **05:06** for the simulated WhatsApp flow.

The MP4 is shared separately with evaluators. The local recording is `recordings/FitPulse-demo.mp4` and is excluded from Git. [Read the walkthrough and narration](docs/DEMO_RECORDING_SCRIPT.md).

## Technology stack

| Layer | Tools and responsibilities |
| --- | --- |
| Frontend | Next.js 16 App Router, React 19 and TypeScript for public pages and the admin workspace |
| Interface | Tailwind CSS 4, Motion, Lucide, next-themes and Recharts for layouts, interaction, themes and charts |
| Forms and server state | React Hook Form, Zod and TanStack Query for input handling, validation and workspace refreshes |
| Backend | Next.js Route Handlers, Auth.js, bcryptjs and server-side TypeScript services |
| Persistence | PostgreSQL 17, Prisma 7.10.1, Prisma’s PostgreSQL adapter and pg |
| Integrations | Inngest for scheduling, Resend for email, Twilio for WhatsApp and ngrok for restricted HTTPS callbacks |
| Quality | Vitest, Playwright, ESLint and the TypeScript compiler |

The production build pre-renders Home, Features, Integrations, About and Contact as static HTML. Each page supplies metadata and a canonical URL. A sitemap and robots rules support discovery. Private dashboard pages request no indexing. The workspace refreshes its snapshot every 20 seconds.

## Architecture

The database owns the schedule and attempt history. Inngest transports due job IDs so a worker can reload the current member, template and consent before sending.

```mermaid
flowchart TB
    Admin["Admin dashboard"] -->|Auth.js session| API["Next.js admin API"]
    API --> Services["Validation and scheduling"]
    Services --> DB[("PostgreSQL via Prisma")]
    Clock["Inngest minute trigger"] --> Rules["Evaluate rules and find due jobs"]
    Rules <--> DB
    Rules -->|Due job ID| Worker["Dispatch worker"]
    Worker <--> DB
    Worker --> Providers["Resend or Twilio"]
    Providers -->|Signed POST| Hooks["Webhook handlers"]
    Hooks --> DB
    classDef green fill:#14532D,stroke:#4ADE80,color:#fff
    class DB,Worker green
```

## Delivery workflow

```mermaid
flowchart TD
    A["Admin schedule or automation rule"] --> B["Render template and store unique job"]
    B --> C["Claim due job atomically"]
    C --> D{"Still eligible and authorized?"}
    D -->|No| E["Stop before provider call"]
    D -->|Email| F["Add unsubscribe link and call Resend"]
    D -->|WhatsApp| G["Send approved content through Twilio"]
    F --> H{"Provider response"}
    G --> H
    H -->|Accepted| I["Store provider ID and mark SENT"]
    H -->|429 with attempts left| J["Set next retry time"]
    J --> C
    H -->|Rejected or uncertain| K["Stop and review"]
    I --> L["Verify and deduplicate signed receipt"]
    L --> M["Record delivery or failure"]
    classDef halt fill:#791B2C,stroke:#DC143C,color:#fff
    class E,K halt
```

A provider ID establishes acceptance. A delivery receipt confirms delivery to the receiving system. Neither establishes that the member read the message.

## Database

[Prisma schema](prisma/schema.prisma) · [Entity relationships](docs/DATABASE.md) · [Migration history](prisma/migrations)

| Domain | Models |
| --- | --- |
| Studio operations | `Branch`, `Member`, `Membership`, `ClassSession`, `ClassBooking` |
| Communication | `Template`, `Campaign`, `Automation`, `ScheduledMessage` |
| Provider evidence | `MessageAttempt`, `MessageLog`, `WebhookEvent` |
| Permission and audit | `Consent`, `UnsubscribeToken`, `AuditLog` |

The schema uses 15 application tables, 11 enums and 21 foreign keys. Unique constraints protect member codes, bookings, template names per channel, consent per member and channel, job keys and webhook identities. Monetary amounts use decimals. Timestamps use UTC, with class times rendered in the branch’s time zone.

## Project structure

```text
fitpulse-automation/
├── config/                 Restricted ngrok traffic policy
├── docs/                   Runbooks, verification notes and screenshots
├── prisma/                 Schema, migrations and seed data
├── prisma.config.ts        Prisma CLI and database configuration
├── src/
│   ├── app/                Public, auth, dashboard, API and unsubscribe routes
│   ├── auth.ts             Credentials provider and session configuration
│   ├── components/         Marketing, dashboard, layout and UI components
│   ├── lib/                Database client, authorization and validation
│   └── services/           Admin operations, queue, providers and callbacks
└── tests/                  Vitest suites, Playwright journeys and QA runner
```

## Local installation

Use Node.js 26 and npm, PostgreSQL 17 with a local role that can create schemas, and Git. Start with a local database and blank provider credentials to explore the UI without sending messages.

<details open>
<summary><strong>1. Clone the project and install dependencies</strong></summary>

```sh
git clone https://github.com/mohitpatel1924/fitpulse-automation.git
cd fitpulse-automation
npm ci
test -f .env || cp .env.example .env
pg_isready -h localhost
```

</details>

<details>
<summary><strong>2. Configure PostgreSQL and administrator login</strong></summary>

Review the [environment table](#environment) and keep the local file private. Only on a fresh installation without the target database, run `createdb -h localhost fitpulse_db`. Set `DATABASE_URL` to your local PostgreSQL URL. For local role authentication on macOS you can also set the URL for the current terminal only.

```sh
export DATABASE_URL="postgresql://$(id -un)@localhost:5432/fitpulse_db?schema=public"
```

Set `AUTH_URL` and `NEXT_PUBLIC_SITE_URL` to `http://localhost:3000` for local use. Generate an independent random `AUTH_SECRET` in a password manager, set `ADMIN_EMAIL` and store a bcrypt hash of your administrator password in `ADMIN_PASSWORD_HASH`. Escape each dollar sign as `\$` in the env file. Use 8–72 UTF-8 bytes. On macOS, with a new strong password on the clipboard, this command replaces the clipboard with the escaped hash for pasting into the env file.

```sh
pbpaste | node -e 'let s=require("fs").readFileSync(0,"utf8");if(s.length<8||Buffer.byteLength(s)>72||/[\r\n]/.test(s))process.exit(1);process.stdout.write(require("bcryptjs").hashSync(s,12).replaceAll("$",String.fromCharCode(92)+"$"))' | pbcopy
```

</details>

<details>
<summary><strong>3. Apply reviewed migrations and start the application</strong></summary>

Run these commands from the repository root. For an existing database, check `npx prisma migrate status` first and stop on unexpected drift. Use the seed step only for a new local sandbox. It adds fictional examples and disabled automation rules.

```sh
npx prisma validate
npx prisma generate
npx prisma migrate deploy
npx prisma migrate status
npm run seed
npm run dev
```

Visit [the local login page](http://localhost:3000/login) using the configured administrator account.

</details>

<details>
<summary><strong>4. Start the private scheduler</strong></summary>

Start the local clock in a second terminal with `INNGEST_DEV=1` set in the app environment before startup.

```sh
npx --yes inngest-cli@1.60.0 dev --host 127.0.0.1 --no-discovery -u http://localhost:3000/api/inngest
```

Open [Inngest locally](http://127.0.0.1:8288) and confirm the schedule and dispatch functions are registered. Leave automation rules disabled until timing and recipients have been reviewed.

</details>

## Environment

Copy [`.env.example`](.env.example) once. Replace placeholders locally, restart the server after edits and rebuild when changing public variables in production mode. Keep secrets out of Git and out of `NEXT_PUBLIC_*` variables.

<details>
<summary><strong>All 18 settings and when to use them</strong></summary>

| Variable | Local example or placeholder | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | `<local PostgreSQL connection URL>` | Prisma CLI and application database |
| `AUTH_URL` | `http://localhost:3000` | Login and trusted admin origin |
| `AUTH_SECRET` | `<random secret>` | Session protection and unsubscribe token generation |
| `ADMIN_EMAIL` | `<administrator address>` | Single administrator identity |
| `ADMIN_PASSWORD_HASH` | `<escaped bcrypt hash>` | Password verification |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Replace with the external HTTPS origin for sandbox delivery |
| `RESEND_API_KEY` | `<sending key>` | Resend API access |
| `RESEND_FROM_EMAIL` | `<permitted sender>` | Approved sender address |
| `RESEND_WEBHOOK_SECRET` | `<endpoint signing secret>` | Verify email events |
| `TEST_EMAIL` | `<authorized recipient>` | Single email allowlist entry |
| `TWILIO_ACCOUNT_SID` | `<account SID>` | Twilio account identifier |
| `TWILIO_AUTH_TOKEN` | `<account token>` | API access and callback verification |
| `TWILIO_WHATSAPP_FROM` | `<sandbox sender in E.164>` | Sandbox sender |
| `TEST_WHATSAPP` | `<joined handset in E.164>` | Single WhatsApp allowlist entry |
| `INNGEST_DEV` | `1` | Private local development only |
| `INNGEST_EVENT_KEY` | `<hosted event key>` | Hosted Inngest only |
| `INNGEST_SIGNING_KEY` | `<hosted signing key>` | Hosted Inngest only |

</details>

## Sandbox setup

1. **Callbacks.** Follow the [integration runbook](docs/INTEGRATION_SETUP.md) and [webhook guide](docs/WEBHOOK_SETUP.md). Use the [ngrok policy](config/ngrok-traffic-policy.yml) with inspection disabled. It allows the required callbacks, unsubscribe paths and selected assets while blocking admin routes and Inngest. Keep `AUTH_URL` local.
2. **Email.** Configure [Resend](docs/RESEND_SETUP.md) with an authorized sender and recipient. Subscribe to `email.sent`, `email.delivered`, `email.bounced`, `email.failed` and `email.suppressed`. A stable job key protects email retries.
3. **WhatsApp.** Join the [Twilio sandbox](docs/TWILIO_WHATSAPP_SETUP.md) and map an approved `HX` Content SID to a template. Order variables to match the approved slots. The SDK sets the status callback to the same external URL as incoming messages.
4. **Schedule.** Start [Inngest](docs/INNGEST_SETUP.md), select an active member with explicit channel consent and choose an active template. Check existing jobs first, then schedule one authorized delivery. The immediate send button creates a separate request.

## HTTP API

| Method | Route | Access and purpose |
| --- | --- | --- |
| GET, POST | `/api/auth/[...nextauth]` | Auth.js sign-in and session handlers |
| GET | `/api/admin/profile`, `/api/admin/health` | Protected profile and database checks |
| GET, POST | `/api/admin/workspace` | Admin snapshot and same-origin JSON commands |
| GET, PUT, POST | `/api/inngest` | Registration and job execution on the private development server |
| POST | `/api/hooks/resend` | Signed email events |
| POST | `/api/hooks/twilio` | Signed WhatsApp status updates and incoming messages |
| GET, POST | `/unsubscribe/[token]` | Read-only confirmation page and same-origin opt-out |

See the [API reference](docs/API.md) for command names, required fields and response codes.

## Security and recovery

- **Access control.** Auth.js checks bcrypt credentials. Private handlers verify administrator identity and role. Workspace writes require a matching origin and validated input.
- **Consent.** Each channel starts disabled. A contact change withdraws permission for that address or number. Email links use expiring token hashes. Confirmation or a verified WhatsApp STOP withdraws the relevant permission and suppresses pending jobs.
- **Webhooks.** Resend verification uses the unmodified body, timestamp and signature. Twilio verification uses form fields, the account and exact public callback URL. Unique event identities prevent duplicate processing. Late events cannot downgrade terminal states.
- **Retries.** Confirmed rate limits wait one minute, then two minutes, or longer when `Retry-After` requires it. The ceiling is three total attempts. A timeout or an interrupted claim older than 15 minutes stops as `UNCERTAIN`. Check provider history before considering another send.

## Verification and production build

The [recorded local checks](docs/IMPLEMENTATION_PROGRESS.md) passed TypeScript, ESLint, **24 Vitest tests** and **4 Playwright journeys**. The production build completed all 17 static generation tasks. The test badge summarizes that local run.

The [test runner](tests/run.ts) requires local `fitpulse_db`, applies migrations in the separate `fitpulse_qa` schema and disables real delivery credentials. Browser checks use a temporary login and port 3197. QA rows persist across runs.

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

## Limitations and next steps

| Current boundary | Proposed follow-up |
| --- | --- |
| Twilio sender and content lookups returned HTTP 401 with code 20003. | Confirm account permissions, template approval and handset consent before a live delivery and STOP test. |
| Both audits report two high findings tied to one nested Zod advisory in Inngest. | Test a compatible SDK patch when available. Keep development endpoints private. |
| One administrator and one allowlisted test recipient per channel. | Design branch-scoped roles and review consent controls before expanding access. |
| The client filters a complete workspace snapshot. | Add server-side pagination and aggregation for larger datasets. |
| The public contact form demonstrates validation only. | Connect a submission service if the studio needs to receive enquiries. |

## Documentation

| Task | Guides |
| --- | --- |
| Understand the system | [Architecture](docs/ARCHITECTURE.md) · [Database](docs/DATABASE.md) · [API](docs/API.md) |
| Configure services | [Integration setup](docs/INTEGRATION_SETUP.md) · [Resend](docs/RESEND_SETUP.md) · [Twilio](docs/TWILIO_WHATSAPP_SETUP.md) · [Inngest](docs/INNGEST_SETUP.md) · [Webhooks](docs/WEBHOOK_SETUP.md) |
| Verify and operate | [Testing](docs/TESTING.md) · [Security](docs/SECURITY.md) · [Deployment](docs/DEPLOYMENT.md) · [Troubleshooting](docs/TROUBLESHOOTING.md) |
| Review the internship project | [Progress](docs/IMPLEMENTATION_PROGRESS.md) · [Demo script](docs/DEMO_RECORDING_SCRIPT.md) · [Submission](docs/SUBMISSION.md) |

## Developer

**[Mohit Patel](https://github.com/mohitpatel1924)** · Full Stack Web Development intern at MaMo TechnoLabs LLP

[Public repository](https://github.com/mohitpatel1924/fitpulse-automation) · [Back to overview](#overview)
