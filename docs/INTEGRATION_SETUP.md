# Integration runbook

1. Complete the README setup. Keep all automations disabled at first. Open the protected health endpoint in your logged-in browser and confirm `ok`.
2. Use a private HTTPS tunnel or staging endpoint with the route restrictions in [webhooks](WEBHOOK_SETUP.md). Set NEXT_PUBLIC_SITE_URL to its origin. AUTH_URL remains the URL where you log in. Restart the app after env changes and rebuild when using production mode.
3. Configure [Resend](RESEND_SETUP.md) and [Twilio](TWILIO_WHATSAPP_SETUP.md). Enter only your authorized email and joined WhatsApp number as TEST_EMAIL and TEST_WHATSAPP. Never use a list, wildcard or a customer's live details.
4. Add a dedicated member in an active branch. Record explicit permission for each contact channel separately. Editing a contact revokes its previous grant. Do not change a seeded contact into a real recipient.
5. Use Templates to review active content. On Integrations select the member and one template. Confirm a single authorized send. Record the returned ID privately and check provider history and signed callbacks. A configured flag only indicates local settings are present.
6. Start [Inngest](INNGEST_SETUP.md). Schedule a second authorized message several minutes ahead. Check cancellation, then repeat for execution if permitted. Enable one rule at a time. Disable the rule and revoke consent after testing.

No send is required to run the automated suite. Live delivery requires credentials and recipient authorization.
