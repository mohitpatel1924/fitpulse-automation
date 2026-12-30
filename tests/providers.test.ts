import { vi, test, expect, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import { db } from "@/lib/db/prisma";
import { deliver, hash } from "@/services/providers";
vi.mock("server-only", () => ({}));
const calls = vi.hoisted(() => ({ email: vi.fn(), whatsapp: vi.fn() }));
vi.mock("resend", () => ({
  Resend: class {
    emails = { send: calls.email };
  },
}));
vi.mock("twilio", () => ({
  default: () => ({ messages: { create: calls.whatsapp } }),
}));
if (new URL(process.env.DATABASE_URL!).search !== "?schema=fitpulse_qa")
  throw Error();
const p = db();
afterAll(() => p.$disconnect());
test("mock SDK calls enforce sandbox, stable email payload and approved WhatsApp content", async () => {
  const code = randomUUID(),
    email = code + "@example.invalid",
    phone = "+14155550123";
  Object.assign(process.env, {
    AUTH_SECRET: randomUUID(),
    RESEND_API_KEY: randomUUID(),
    RESEND_FROM_EMAIL: "studio@example.invalid",
    TEST_EMAIL: email,
    RESEND_WEBHOOK_SECRET: randomUUID(),
    NEXT_PUBLIC_SITE_URL: "https://example.invalid",
    TWILIO_ACCOUNT_SID: randomUUID(),
    TWILIO_AUTH_TOKEN: randomUUID(),
    TWILIO_WHATSAPP_FROM: "+14155550111",
    TEST_WHATSAPP: phone,
  });
  const m = await p.member.create({
    data: {
      code,
      firstName: "Alex",
      email,
      phone,
      branch: { create: { name: "Studio", code, timeZone: "UTC" } },
      consents: {
        create: [
          { channel: "EMAIL", granted: true },
          { channel: "WHATSAPP", granted: true },
        ],
      },
    },
  });
  const message = await p.scheduledMessage.create({
    data: {
      memberId: m.id,
      recipient: email,
      channel: "EMAIL",
      scheduledAt: new Date(),
      renderedBody: "Welcome",
      renderedSubject: "Hello",
      idempotencyKey: code,
    },
  });
  const yes = async () => true;
  expect(
    await deliver(
      { ...message, recipient: "unauthorized@example.invalid" },
      yes,
    ),
  ).toEqual({ error: "SANDBOX_BLOCKED" });
  expect(await deliver(message, async () => false)).toEqual({
    error: "SUPPRESSED",
  });
  expect(calls.email).not.toHaveBeenCalled();
  calls.email
    .mockResolvedValueOnce({ error: { statusCode: 429 } })
    .mockResolvedValueOnce({ data: { id: code } });
  expect(await deliver(message, yes)).toEqual({ error: "RATE_LIMIT" });
  expect(await deliver(message, yes)).toEqual({ id: code });
  expect(calls.email.mock.calls[0]).toEqual(calls.email.mock.calls[1]);
  const [body, options] = calls.email.mock.calls[0];
  expect(options.idempotencyKey).toBe(code);
  const token = body.text.split("/unsubscribe/")[1];
  expect(
    await p.unsubscribeToken.count({ where: { tokenHash: hash(token) } }),
  ).toBe(1);
  const wa = { ...message, channel: "WHATSAPP" as const, recipient: phone };
  expect(await deliver(wa, yes)).toEqual({ error: "SANDBOX_BLOCKED" });
  calls.whatsapp.mockResolvedValueOnce({ sid: code });
  const contentSid = "HX" + code.replaceAll("-", "");
  expect(await deliver({ ...wa, contentSid }, yes)).toEqual({ id: code });
  expect(calls.whatsapp).toHaveBeenCalledWith(
    expect.objectContaining({ to: "whatsapp:" + phone, contentSid }),
  );
});
