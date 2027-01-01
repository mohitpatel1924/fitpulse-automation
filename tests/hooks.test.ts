import { vi, test, expect, afterAll } from "vitest";
import { randomBytes, createHmac, randomUUID } from "node:crypto";
import twilio from "twilio";
import { POST } from "@/app/api/hooks/[provider]/route";
import { db } from "@/lib/db/prisma";
vi.mock("server-only", () => ({}));
if (new URL(process.env.DATABASE_URL!).search !== "?schema=fitpulse_qa")
  throw Error();
const p = db();
afterAll(() => p.$disconnect());
const base = "https://example.invalid";
function invoke(
  provider: string,
  body: string,
  headers: Record<string, string>,
) {
  return POST(
    new Request(base + "/api/hooks/" + provider, {
      method: "POST",
      body,
      headers,
    }),
    { params: Promise.resolve({ provider }) },
  );
}
test("Twilio authenticates STOP and deduplicates replays", async () => {
  const secret = randomUUID(),
    account = randomUUID(),
    code = randomUUID();
  const phone = "+1415555" + Math.floor(Math.random() * 9000 + 1000);
  Object.assign(process.env, {
    NEXT_PUBLIC_SITE_URL: base,
    TWILIO_ACCOUNT_SID: account,
    TWILIO_AUTH_TOKEN: secret,
  });
  const member = await p.member.create({
    data: {
      firstName: "QA",
      phone,
      code,
      branch: { create: { name: "Test", timeZone: "UTC", code } },
      consents: {
        create: [
          { channel: "WHATSAPP", granted: true },
          { channel: "EMAIL", granted: true },
        ],
      },
    },
  });
  const sid = "SM" + randomBytes(16).toString("hex");
  const scheduled = await p.scheduledMessage.create({
    data: {
      memberId: member.id,
      channel: "WHATSAPP",
      recipient: phone,
      idempotencyKey: randomUUID(),
      renderedBody: "Class",
      scheduledAt: new Date(),
      status: "SENT",
      messageAttempts: {
        create: {
          provider: "TWILIO",
          attemptNumber: 1,
          status: "SUCCEEDED",
          messageLog: {
            create: {
              provider: "TWILIO",
              providerMessageId: sid,
              status: "SENT",
            },
          },
        },
      },
    },
  });
  const pending = await p.scheduledMessage.create({
    data: {
      memberId: member.id,
      channel: "WHATSAPP",
      recipient: phone,
      idempotencyKey: randomUUID(),
      renderedBody: "Class",
      scheduledAt: new Date(Date.now() + 60000),
    },
  });
  const callback = async (status: string, path = "/api/hooks/twilio") => {
    const form = {
      MessageSid: sid,
      AccountSid: account,
      MessageStatus: status,
    };
    return invoke("twilio", new URLSearchParams(form).toString(), {
      "x-twilio-signature": twilio.getExpectedTwilioSignature(
        secret,
        base + path,
        form,
      ),
    });
  };
  expect((await callback("delivered", "/wrong")).status).toBe(403);
  for (const value of ["delivered", "delivered", "failed"])
    expect((await callback(value)).status).toBe(200);
  expect(
    (
      await p.scheduledMessage.findUniqueOrThrow({
        where: { id: scheduled.id },
      })
    ).status,
  ).toBe("DELIVERED");
  const params = {
    MessageSid: "SM" + randomBytes(16).toString("hex"),
    From: "whatsapp:" + phone,
    Body: "STOP",
    AccountSid: account,
  };
  const signature = twilio.getExpectedTwilioSignature(
    secret,
    base + "/api/hooks/twilio",
    params,
  );
  const send = (sig: string) =>
    invoke("twilio", new URLSearchParams(params).toString(), {
      "x-twilio-signature": sig,
      "content-type": "application/x-www-form-urlencoded",
    });
  expect((await send("invalid")).status).toBe(403);
  expect((await send(signature)).status).toBe(200);
  expect((await send(signature)).status).toBe(200);
  expect(
    (await p.scheduledMessage.findUniqueOrThrow({ where: { id: pending.id } }))
      .status,
  ).toBe("OPTED_OUT");
  const consent = await p.consent.findFirstOrThrow({
    where: { memberId: member.id, channel: "WHATSAPP" },
  });
  expect(
    await p.auditLog.count({
      where: { entityId: consent.id, action: "optOut" },
    }),
  ).toBe(1);
  expect(
    await p.webhookEvent.count({
      where: { providerMessageId: params.MessageSid },
    }),
  ).toBe(1);
  expect(
    (
      await p.consent.findMany({
        where: { memberId: member.id, granted: true },
      })
    ).map((x) => x.channel),
  ).toEqual(["EMAIL"]);
});
test("Resend verifies raw payload, timestamp and signature", async () => {
  const key = randomBytes(32),
    id = randomUUID(),
    body = JSON.stringify({
      type: "email.sent",
      data: { email_id: randomUUID() },
    });
  Object.assign(process.env, {
    RESEND_API_KEY: randomUUID(),
    RESEND_WEBHOOK_SECRET: "whsec_" + key.toString("base64"),
  });
  const send = (offset: number, raw = body) => {
    const time = String(Math.floor(Date.now() / 1000) + offset);
    const sig = createHmac("sha256", key)
      .update([id, time, body].join("."))
      .digest("base64");
    return invoke("resend", raw, {
      "svix-id": id,
      "svix-timestamp": time,
      "svix-signature": "v1," + sig,
    });
  };
  expect((await send(-900)).status).toBe(403);
  expect((await send(0, body + " ")).status).toBe(403);
  expect((await send(0)).status).toBe(200);
});
