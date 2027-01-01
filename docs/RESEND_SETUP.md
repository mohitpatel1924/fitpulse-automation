# Resend email

Use the [Resend Node guide](https://resend.com/docs/send-with-nodejs) and [webhook verification](https://resend.com/docs/webhooks/verify-webhooks-requests). Create a sending key, select an authorized test sender or verified domain and subscribe to email.sent, email.delivered, email.bounced, email.failed and email.suppressed at `/api/hooks/resend`.

Set RESEND_API_KEY, RESEND_FROM_EMAIL (bare address or a single display name followed by an address in angle brackets), RESEND_WEBHOOK_SECRET and TEST_EMAIL (one lowercase address). With the test sender use your permitted account address. Require a stable AUTH_SECRET, HTTPS site URL and member email consent.

FitPulse sends plain text with a private confirmation link and List-Unsubscribe header. It uses the scheduled message key as the Resend idempotency key. Keep the secret and URL stable during retries. The server stores a hash of the link token, which expires after 90 days. A normal GET never revokes consent.

Confirm provider acceptance with an ID and delivery with a signed callback. Troubleshoot sender restrictions in the provider console. Avoid recording private IDs or the link token.
