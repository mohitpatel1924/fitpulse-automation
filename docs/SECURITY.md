# Security review

This is a local sandbox assessment. A public release still needs review.

- The credentials provider checks the configured administrator email and bcrypt hash. JWT sessions expire after eight hours. The server checks the admin ID, role and email before reading or writing private data. The admin API requires a matching origin on JSON writes. Auth.js controls its own form protection.
- Sensitive operations have process-local limits of 15 login attempts and 30 workspace writes per minute. These are shared across users of one process and can deny legitimate logins. Use distributed, identity-aware throttling and request limits at a trusted gateway before deployment.
- Prisma validates parameters through typed queries. Zod checks commands. React displays text and email sends plain text. Never put secrets in public environment variables. Restrict access to webhook and unsubscribe URLs in logs.
- Provider signatures, replay identities, consent and immutable attempt numbers are separate safeguards. Customer contact changes revoke consent. A request already in flight cannot be withdrawn. Keep Inngest development mode off on public interfaces.
- The administrator sees contact details and rendered content. Treat database backups, test videos and exports as private. Define retention and deletion procedures before storing live customer data.
- Review CSP for Next streaming and restrict network access before deployment. Response headers currently deny framing, sniffing, referrer sharing outside the origin-only unsubscribe exception, microphone, camera and geolocation.

## Dependency review

The initial audits reported six high package findings across three advisories. Scoped overrides updated Effect to 3.22.6 and mysql2 to 3.27.0 while retaining Prisma 7.10.1. Both audits now report two high findings for one unresolved advisory, counting Inngest and its nested Zod.

| Dependency path | Exposure assessment |
| --- | --- |
| prisma → @prisma/config → effect 3.20.0 (resolved) | [TemplateLiteral regular expression denial of service](https://github.com/advisories/GHSA-7589-6fvf-x4pw). FitPulse's message renderer uses its own fixed expression. No application route was found compiling attacker input into Effect schemas. Treat tooling inputs as trusted. |
| prisma → mysql2 3.24.4 (resolved) | [SQL escaping](https://github.com/advisories/GHSA-f763-mv98-7rv9). The application uses PostgreSQL with pg. There is no MySQL connection or affected SQL mode in the application. |
| inngest → zod 3.25.76 | [Oversized collection memory exhaustion](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5). The application uses Zod 4.6.7 directly. The older nested dependency remains. Do not expose unsigned Inngest endpoints. Limit payload sizes upstream. Reachability through every SDK path is unverified. |

Inngest 4.28.1 requires Zod ^3.25.0. The audit suggests downgrading Inngest to 0.3.0. Forcing a new major Zod version into that SDK risks breaking its validators. Wait for a compatible patched SDK or backport. Keep Prisma at 7.10.1. Monitor for compatible patched SDKs and rerun the migration, scheduler, callback and browser checks after updates. Dry-run npm installation reports OpenTelemetry peer range warnings. The pg adapter also produces a concurrent client.query deprecation warning in tests. Recheck compatibility before moving to pg 9.

## Publication check

The registry still lists Inngest 4.28.1 as the latest stable release and Zod 3.25.76 as the latest 3.x release. The advisory affects versions below 4.6.6. Inngest imports the v3 API explicitly, so replacing its package with a v4 release would not establish that those validation paths are patched. No compatible update was identified. Keep the development handler bound to loopback and blocked by the tunnel.

The final submission review scanned the index and reachable Git history for configured secret values, common credential patterns and contact details. No credential match was found. Git author and committer metadata is public. Use a GitHub no-reply address for new commits.
