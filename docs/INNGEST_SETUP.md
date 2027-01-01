# Inngest

Set INNGEST_DEV=1 only for the local app, start Next.js, then run

```sh
npx --yes inngest-cli@1.60.0 dev --host 127.0.0.1 --no-discovery -u http://localhost:3000/api/inngest
```

Visit http://127.0.0.1:8288 and verify the schedule and dispatch functions. Keep both processes running. Never expose the dev server or unsigned development handler publicly. Hosted execution requires INNGEST_EVENT_KEY and INNGEST_SIGNING_KEY, with local mode off.

Every minute, enabled rules evaluate member creation, status changes, membership expiry, bookings and cancellations. Offsets are minutes relative to the corresponding event. Negative reminder offsets precede expiry or class start. Rules skip deadlines before their last edit and deadlines more than a day old. Enable immediate rules before the test event. The database retains future rows across process restarts.

The clock emits fitpulse/due events with database IDs. The worker has no Inngest retries. The database schedules eligible application retries. An uncertain send must be reconciled with provider history before considering another send. Rule edits cancel outstanding rows linked to that rule.

Each clock run marks elapsed active plans EXPIRED. The expiry notice accepts an expired plan only after its deadline and checks for a replacement active plan at dispatch. Reminder jobs stop when their deadline passes. Confirmed rate limits use the longer of exponential backoff and Retry-After. A claim left in SENDING for more than 15 minutes becomes FAILED with UNCERTAIN, including the unfinished attempt. Reconcile it privately before considering any new message.
