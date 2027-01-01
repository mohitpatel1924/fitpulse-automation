# Twilio WhatsApp Sandbox

1. Open [Twilio Sandbox](https://www.twilio.com/docs/whatsapp/sandbox) in your own account. Review any trial restrictions. Do not upgrade or incur charges without approval.
2. The authorized tester must send the join phrase shown by Twilio from their WhatsApp account to the sandbox number. Wait for confirmation. Rejoin if membership expires. Joining and consent are separate.
3. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM (the sandbox number in E.164) and TEST_WHATSAPP (the joined tester in E.164). Use the same account for signature verification. Configure inbound messages to POST to `/api/hooks/twilio`. Sends set the statusCallback URL automatically.
4. Copy a sandbox-supported approved Content SID beginning HX into a WhatsApp template. Mirror the approved text in the editor. Put named variables in the numerical order expected by the approved template. For example, for slots 1 and 2 for date and time, use {{classDate}} followed by {{classTime}} and select the relevant booking. The SDK sends the Content SID and numbered variables. The provider controls the actual text. Verify the mapping in Twilio before sending.
5. FitPulse requires approved content even within the customer-service window. Free-form messaging is disabled. Sample WhatsApp templates have no approved SID and will be blocked until configured. Only use templates your sandbox supports.
6. Confirm member opt-in, send once through Integrations, then verify the SID and delivery receipt. Test inbound STOP and confirm future WhatsApp messages are suppressed. A new grant requires fresh explicit consent.

## Sandbox verification status

The account lookup succeeded for the active trial account. The WhatsApp sender list and Content API both returned HTTP 401 with [Twilio error 20003](https://www.twilio.com/docs/api/errors/20003). The exact account restriction is unconfirmed. The lookup alone cannot verify the shared sandbox sender. The local setup also lacks TEST_WHATSAPP, an active WhatsApp template with an approved HX identifier and a WhatsApp consent grant.

In the Twilio Console, select the same account as the configured SID. Open Messaging → Try it out → Send a WhatsApp message. Confirm the sandbox sender, join instructions and supported content there. Check that the SID and auth token belong to that account and region. If access is denied, ask the account owner or Twilio Support to review Messaging and Content permissions. Never share the auth token. Complete steps 2–5 above, restart FitPulse and obtain explicit approval before step 6. Only simulated callbacks and STOP processing have passed.
