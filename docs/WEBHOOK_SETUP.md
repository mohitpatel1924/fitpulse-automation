# Public callbacks

Authenticate the ngrok agent privately and use the reserved HTTPS origin assigned to your own account. From the project root run

```sh
ngrok http http://127.0.0.1:3000 --url "$PUBLIC_ORIGIN" --inspect=false --traffic-policy-file config/ngrok-traffic-policy.yml
```

Set the shell variable PUBLIC_ORIGIN to your reserved HTTPS origin before running the command. The policy permits POST to /api/hooks/resend and /api/hooks/twilio, GET/HEAD/POST to a 64-character lowercase hexadecimal unsubscribe path and GET/HEAD for selected static assets. Keep the original Host and Origin. Keep port 8288 private. Never log request bodies or unsubscribe URLs.

Expect 404 on /, /dashboard, /api/admin/workspace and /api/inngest over the tunnel. Check an unsigned POST to each hook for 403 and a nonexistent, correctly shaped unsubscribe link for 410. A real unused link should render a confirmation on GET. Check the local agent reports inspection disabled. Stop the tunnel once testing ends.

Use the exact external HTTPS origin without path in NEXT_PUBLIC_SITE_URL. No extra query parameters or trailing slash on callback endpoints. Reconfigure both dashboards after a tunnel URL change.

The Resend SDK checks the raw body, Svix headers and timestamp. The Twilio SDK checks form fields against the external URL and account. See [Twilio request validation](https://www.twilio.com/docs/usage/webhooks/webhooks-security). Resend event IDs and Twilio SID plus event type deduplicate replays. Terminal states do not regress. Missing message logs for delivery receipts return 503 so the event can be retried. Check provider logs if retries are exhausted. Avoid manual changes to the database.

Use a confirmed email link or signed inbound STOP to revoke consent. Repeated callbacks must leave one event and the same final state.
