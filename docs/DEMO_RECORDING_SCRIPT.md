# FitPulse walkthrough

Use the isolated QA profile for the browser tour. The live evidence is a redacted summary from the December 30 test. Never open a private inbox, provider console, address bar with a token, or environment editor on camera. Keep real sending disabled.

## Home

Welcome to FitPulse, a communication platform for gyms and yoga studios. I built this project for my full stack development internship at MaMo TechnoLabs. Imagine a studio where a new member signs up today, books a class tomorrow, and needs a reminder when their plan ends. FitPulse helps the studio follow up without losing track of permission.

## Features

The public website explains how the service works. The production build generates all five public pages as static HTML. That means visitors and search engines receive the headings and descriptions in the initial response. The contact form demonstrates validation only. It does not submit a sales enquiry.

## Integrations

There are three services behind the dashboard. Resend handles email. Twilio provides the WhatsApp sandbox. Inngest runs the clock and the workers. I'll show the browser workflow with fictional data first. Then we'll look at a real email delivery that I checked against Resend.

## Login

This is the administrator sign in. The server compares the password with a stored hash and checks the administrator identity before returning private data. The demonstration uses a temporary test account. All outgoing provider credentials are disabled in this browser session.

## Overview

The dashboard brings scheduled work and delivery history together. The administrator can filter results by date and channel, check failures, and review recent activity. The database keeps each delivery attempt separately, so a retry does not erase what happened the first time.

## Members

Here I create a branch and a fictional member called Anaya. Each member has a unique code. The branch determines which time zone to use when displaying class times in a message. Membership plans and bookings let a template refer to an expiry date or an upcoming session.

## Consent

Anaya starts with both permissions switched off. I grant email permission for this fictional profile. WhatsApp remains independent. Changing a contact address withdraws permission for the old address. The worker also checks permission immediately before contacting the provider.

## Templates

Here is the email editor. I type a greeting using the first name and branch variables. The preview shows how the message will read. A welcome email works even when the member has no plan or booking. A class reminder needs a confirmed booking. Unsupported variables produce an error beside the field.

## Scheduled

I select the member, an active template, and a future time. The form rejects a time in the past. A future schedule can be saved while delivery is disabled, and the dashboard explains that restriction. The database keeps a unique key so repeating the same request does not create another job.

## Automations

These rules are timed relative to an event. A welcome email can run immediately. A WhatsApp follow up can run an hour later if the recipient is eligible. Negative offsets place reminders before an expiry or class. Cancelling a class cancels pending reminders and can trigger a separate notification.

## Messages

Every minute the scheduler checks for due work. Inngest passes the message identifier to a dispatcher. One worker claims the row in a transaction. A competing worker cannot claim it again. In the real test, both the scheduler and dispatch runs completed. Let's look at what happened after that.

## Evidence

This is a redacted report from the actual Resend API and PostgreSQL. On December thirtieth the scheduled welcome email was accepted at ten twenty one and one second, universal time. Resend returned a message identifier. The identifier and recipient matched the local record. This scheduled job used one attempt.

## Callbacks

Acceptance alone does not prove delivery. FitPulse verified the signature on the original request body. The sent event was informational because the worker had already saved that state. The delivered event updated the database. A separate provider lookup confirmed delivery. This tells us the receiving server accepted the email. It does not tell us whether someone read it.

## Confirm

The email includes a private unsubscribe link. Here I demonstrate the same flow with an isolated browser fixture. Opening the link only shows a confirmation page. An email scanner can visit this page without changing consent. The recipient must confirm before anything changes.

## Done

The confirmation works even with JavaScript disabled. FitPulse checks the token hash, expiry and request origin. It withdraws email consent and blocks pending email. I also verified that the actual test member is opted out and that another schedule was rejected. I left that choice in place.

## WhatsApp

WhatsApp templates require an approved Content identifier, ordered variables and an authorized sandbox recipient. The account lookup worked, but the sender and content lookups were denied. No live WhatsApp message was sent. Local signed test requests verified delivery callbacks, duplicate handling and the STOP command without changing email permission.

## Recovery

Here are the simulated failure checks. A rate limit starts a delay of one minute and then two minutes, or longer if the provider asks us to wait. Three attempts is the limit. When a timeout leaves the result uncertain, FitPulse stops. The administrator must review provider history before considering another message.

## Documentation

The repository includes installation steps, migrations and a developer integration guide. It also explains how to expose only the callback and unsubscribe routes, how to run the isolated tests, and which dependency findings remain open. The administrator dashboard and development clock stay private.

## Summary

The result is a working scheduled email flow with real delivery evidence, verified callbacks and an enforced unsubscribe. The WhatsApp workflow has simulated coverage and still needs sandbox authorization. The next demonstration should use a joined test phone, approved content and explicit permission. Thank you for watching FitPulse.

---

To re-record, build the application and run `QA_RECORD=1 npm run test:e2e`. Use the application viewport only, remove login input and review identifiers before sharing. Record the narration above over the relevant screens at about 150 words per minute. For live evidence, show only redacted times, attempt count, matching status and callback types. Never resend an email to recreate footage. Export at 1080p, review the audio and redactions, then share only after approval.
