import "dotenv/config";
import { connect } from "../src/lib/db/client";
import type {
  AutomationTrigger,
  Channel,
} from "../src/generated/prisma/client";
const db = connect();
const rules: [AutomationTrigger, Channel, number, string, string][] = [
  [
    "MEMBER_WELCOME",
    "EMAIL",
    0,
    "Welcome to FitPulse",
    "Welcome {{firstName}}! Your team at {{branchName}} is here to help.",
  ],
  [
    "MEMBER_WELCOME",
    "WHATSAPP",
    60,
    "Studio introduction",
    "Hi {{firstName}}, welcome to {{branchName}}.",
  ],
  [
    "MEMBER_WELCOME",
    "EMAIL",
    1440,
    "Your first session",
    "Hi {{firstName}}, book a class with our coaches.",
  ],
  [
    "MEMBER_WELCOME",
    "EMAIL",
    4320,
    "How is training going?",
    "Hi {{firstName}}, tell us about your first week.",
  ],
  [
    "MEMBERSHIP_RENEWAL_REMINDER",
    "EMAIL",
    -10080,
    "One week to renew",
    "Your {{membershipPlan}} ends on {{expiryDate}}.",
  ],
  [
    "MEMBERSHIP_RENEWAL_REMINDER",
    "WHATSAPP",
    -4320,
    "Three days to renew",
    "Your {{membershipPlan}} ends on {{expiryDate}}.",
  ],
  [
    "MEMBERSHIP_RENEWAL_REMINDER",
    "EMAIL",
    -1440,
    "Renew tomorrow",
    "Your plan ends on {{expiryDate}}.",
  ],
  [
    "MEMBERSHIP_EXPIRED",
    "EMAIL",
    0,
    "Membership expired",
    "Your {{membershipPlan}} ended on {{expiryDate}}.",
  ],
  [
    "CLASS_BOOKING_CONFIRMED",
    "EMAIL",
    0,
    "Booking confirmed",
    "See you for {{className}} on {{classDate}}.",
  ],
  [
    "CLASS_REMINDER",
    "EMAIL",
    -1440,
    "Class tomorrow",
    "{{className}} starts at {{classTime}} with {{instructorName}}.",
  ],
  [
    "CLASS_REMINDER",
    "WHATSAPP",
    -60,
    "Class in one hour",
    "{{className}} starts at {{classTime}}.",
  ],
  [
    "CLASS_CANCELLED",
    "EMAIL",
    0,
    "Class cancelled",
    "{{className}} on {{classDate}} is cancelled.",
  ],
  [
    "CLASS_BOOKING_CANCELLED",
    "EMAIL",
    0,
    "Booking cancelled",
    "Your booking for {{className}} is cancelled.",
  ],
  [
    "MEMBER_STATUS_CHANGED",
    "EMAIL",
    0,
    "Profile updated",
    "Hi {{memberName}}, your status is {{memberStatus}}.",
  ],
];
async function seed() {
  if (
    !["localhost", "127.0.0.1"].includes(
      new URL(process.env.DATABASE_URL!).hostname,
    )
  )
    throw Error("Local seed only");
  await db.$transaction(async (tx) => {
    for (const [trigger, channel, offsetMinutes, name, body] of rules) {
      const id = "sample-" + trigger + offsetMinutes;
      await tx.template.upsert({
        where: { id },
        update: {},
        create: {
          id,
          name,
          body,
          channel,
          subject: channel === "EMAIL" ? name : null,
          status: "ACTIVE",
          variables: Array.from(body.matchAll(/{{(\w+)}}/g), (m) => m[1]),
        },
      });
      await tx.automation.upsert({
        where: { id },
        update: {},
        create: { id, name, trigger, offsetMinutes, templateId: id },
      });
    }
    for (const [i, name] of ["Riverfront Gym", "Lotus Yoga"].entries()) {
      const id = "sandbox-" + i,
        branchId = id;
      await tx.branch.upsert({
        where: { id },
        update: {},
        create: { id, name, code: "DEMO-B" + i, timeZone: "Asia/Kolkata" },
      });
      const email = "member" + i + "@example.invalid";
      await tx.member.upsert({
        where: { id },
        update: {},
        create: {
          id,
          code: "DEMO-M" + i,
          branchId,
          email,
          firstName: i ? "Riya" : "Sam",
          lastName: "Demo",
          consents: { create: [{ channel: "EMAIL" }, { channel: "WHATSAPP" }] },
        },
      });
      const later = (days: number) => new Date(Date.now() + days * 86400000);
      await tx.membership.upsert({
        where: { id },
        update: {},
        create: {
          id,
          memberId: id,
          branchId,
          planName: i ? "Yoga monthly" : "Strength monthly",
          startsAt: later(-10),
          expiresAt: later(20),
          price: 1500,
          currency: "INR",
          status: "ACTIVE",
        },
      });
      await tx.classSession.upsert({
        where: { id },
        update: {},
        create: {
          id,
          branchId,
          name: i ? "Vinyasa" : "Circuit training",
          instructorName: "Alex Demo",
          startsAt: later(3),
          endsAt: later(3 + 1 / 24),
          capacity: 16,
        },
      });
      await tx.classBooking.upsert({
        where: { id },
        update: {},
        create: { id, memberId: id, sessionId: id },
      });
      await tx.scheduledMessage.upsert({
        where: { id },
        update: {},
        create: {
          id,
          idempotencyKey: id,
          memberId: id,
          channel: "EMAIL",
          recipient: email,
          renderedSubject: "Studio visit",
          renderedBody: "Sandbox preview",
          scheduledAt: later(5),
        },
      });
    }
  });
}
seed()
  .catch(() => {
    console.error("Seed failed. Check the local connection and sample codes.");
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
