# Public callbacks

Use a short-lived HTTPS tunnel to a local reverse proxy, for example `cloudflared tunnel --url http://127.0.0.1:8787` after configuring the proxy. Forward only POST /api/hooks/resend, POST /api/hooks/twilio, GET and POST /unsubscribe/* and the Next static assets needed by the page. Preserve payload bytes and external host and scheme for server actions. Deny other routes. Keep port 8288 and the local Inngest handler private. Disable request body logging and redact unsubscribe paths. Do not expose the whole dev server.

Use the exact external HTTPS origin without path in NEXT_PUBLIC_SITE_URL. No extra query parameters or trailing slash on callback endpoints. Reconfigure both dashboards after a tunnel URL change.

The Resend SDK checks the raw body, Svix headers and timestamp. The Twilio SDK checks form fields against the external URL and account. See [Twilio request validation](https://www.twilio.com/docs/usage/webhooks/webhooks-security). Resend event IDs and Twilio SID plus event type deduplicate replays. Terminal states do not regress. Missing message logs for delivery receipts return 503 so the event can be retried. Check provider logs if retries are exhausted. Avoid manual changes to the database.

Use a confirmed email link or signed inbound STOP to revoke consent. Repeated callbacks must leave one event and the same final state.
