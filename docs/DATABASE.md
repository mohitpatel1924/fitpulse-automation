# PostgreSQL

Migrations are in `prisma/migrations`. The initial migration defines 15 application tables, 11 enums and 21 foreign keys. The additive sandbox migration adds branch activation, status-change timing, WhatsApp content fields and a trigger. Use `npx prisma migrate status` and `npx prisma migrate deploy` on the intended database after reviewing pending SQL. Generate with `npx prisma generate`. The adapter pins database sessions to UTC. The UI converts instants to local time and template dates use the branch time zone.

```mermaid
erDiagram
  Branch ||--o{ Member : houses
  Branch ||--o{ ClassSession : hosts
  Member ||--o{ Membership : owns
  Member ||--o{ ClassBooking : makes
  ClassSession ||--o{ ClassBooking : accepts
  Member ||--o{ Consent : grants
  Consent ||--o{ UnsubscribeToken : authorizes
  Member ||--o{ ScheduledMessage : receives
  Template ||--o{ Automation : supplies
  Template ||--o{ Campaign : supplies
  Campaign o|--o{ ScheduledMessage : groups
  Automation o|--o{ ScheduledMessage : schedules
  ScheduledMessage ||--o{ MessageAttempt : tracks
  MessageAttempt ||--o| MessageLog : records
  MessageLog o|--o{ WebhookEvent : matches
```

AuditLog stores the JWT administrator ID and affected entity. There is no application user table. Unique keys cover member and branch codes, member/session pairs, channel/template names, member/channel preferences, provider receipts, attempt numbers, token hashes and message idempotency.

`npm run seed` uses fixed sandbox IDs on localhost. It inserts two branches, two members, plans, sessions, bookings, 14 templates and rules, two scheduled examples and four denied preferences. Re-running preserves edits. Sample addresses end in .invalid. No provider SDK is invoked by the seed. QA uses the separate fitpulse_qa schema.
