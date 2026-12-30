# Architecture

```mermaid
flowchart LR
  Browser -->|JWT and origin checks| Admin[Next.js admin API]
  Admin --> DB[(PostgreSQL)]
  Clock[Inngest minute timer] --> Rules[Rule reconciliation]
  Rules --> DB
  Clock -->|due message IDs| Worker[Atomic claim]
  Worker --> DB
  Worker -->|consent and allowlist| Providers[Resend and Twilio]
  Providers -->|signed callbacks| Hooks[Webhook routes]
  Hooks --> DB
  Recipient -->|confirmed unsubscribe| DB
```

The admin layout requests a session inside Suspense. The client workspace refreshes every 20 seconds. Admin writes and audits share a serializable transaction. A manual sandbox send uses the same claim logic as a clock event.

The worker commits the claim before network I/O. A second worker cannot claim a sending row. Eligibility is read again just before dispatch. An opt-out cannot retract a request already handed to a provider. Confirmed rate limits back off for one and two minutes. Uncertain outcomes stop. Queue recovery checks up to 50 due IDs per minute. This implementation targets small local datasets.
