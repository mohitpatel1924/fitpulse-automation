import { test, expect, vi, afterAll } from "vitest";
import { randomUUID, randomBytes } from "node:crypto";
import { db } from "@/lib/db/prisma";
import { manage } from "@/services/admin";
import { dispatch, schedule, reconcile, sweep } from "@/services/queue";
import { unsubscribe, record } from "@/services/hooks";
import { hash, classify, deliver } from "@/services/providers";
import {
  advances,
  render,
  email,
  phone,
  backoff,
  canRetry,
} from "@/lib/messages";
vi.mock("server-only", () => ({}));
vi.mock("@/services/providers", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/services/providers")>()),
  deliver: vi.fn(),
}));
if (new URL(process.env.DATABASE_URL!).search !== "?schema=fitpulse_qa")
  throw Error("Wrong schema");
const p = db();
afterAll(() => p.$disconnect());
test("template checks", () => {
  expect(render("Hi {{firstName}}", { firstName: "Sam" })).toBe("Hi Sam");
  expect(() => render("{{className}}", {})).toThrow();
  expect(() => render("{{invalid}}", {})).toThrow();
});
test("recipient checks", () => {
  expect(phone.parse("+1 (415) 555-0123")).toBe("+14155550123");
  expect(phone.safeParse("bad").success).toBe(false);
  expect(email.safeParse("a@").success).toBe(false);
});
test("failure policy", () => {
  expect(classify(429)).toBe("RATE_LIMIT");
  expect(classify(400)).toBe("REJECTED");
  expect(classify(503)).toBe("UNCERTAIN");
  expect(backoff(2)).toBe(120000);
  expect(canRetry("RATE_LIMIT", 3, 3)).toBe(false);
  expect(advances("DELIVERED", "FAILED")).toBe(false);
  expect(advances("SENT", "DELIVERED")).toBe(true);
});
test("CRUD, rollback and unique codes", async () => {
  const code = randomUUID();
  await expect(
    p.$transaction(async (tx) => {
      const b = await tx.branch.create({
        data: { code, name: "Sandbox", timeZone: "UTC" },
      });
      await tx.branch.update({ where: { id: b.id }, data: { active: false } });
      expect((await tx.branch.delete({ where: { id: b.id } })).active).toBe(
        false,
      );
      await tx.branch.create({
        data: { code, name: "Sandbox", timeZone: "UTC" },
      });
      await tx.branch.create({
        data: { code, name: "Sandbox", timeZone: "UTC" },
      });
    }),
  ).rejects.toMatchObject({ code: "P2002" });
  expect(await p.branch.findUnique({ where: { code } })).toBeNull();
});
test("opt-in, automation, atomic claim, deduplication and unsubscribe", async () => {
  const code = randomUUID(),
    contact = code + "@example.invalid";
  const run = (data: unknown) => p.$transaction((tx) => manage(tx, data));
  const branchId = (
    await run({
      action: "branch",
      code,
      name: "Test",
      email: "",
      phone: "",
      address: "",
      active: true,
      timeZone: "UTC",
    })
  ).id;
  const templateId = (
    await run({
      action: "template",
      name: code,
      channel: "EMAIL",
      subject: "QA",
      body: "Hello {{firstName}}",
      status: "ACTIVE",
      providerTemplateId: "",
    })
  ).id;
  await p.automation.create({
    data: {
      branchId,
      name: code,
      templateId,
      trigger: "MEMBER_WELCOME",
      enabled: true,
    },
  });
  const memberId = (
    await run({
      action: "member",
      branchId,
      firstName: "Test",
      lastName: "",
      status: "ACTIVE",
      email: contact,
      phone: "",
      code,
    })
  ).id;
  const data = {
    action: "schedule",
    memberId,
    templateId,
    key: randomUUID(),
    scheduledAt: new Date(Date.now() + 3600000).toISOString(),
  };
  const queue = () => p.$transaction((tx) => schedule(tx, data));
  await expect(queue()).rejects.toMatchObject({
    field: "memberId",
    message: expect.stringContaining("opted in"),
  });
  await run({
    action: "consent",
    memberId,
    channel: "EMAIL",
    contact,
    granted: true,
  });
  await reconcile();
  await reconcile();
  expect(await p.scheduledMessage.count({ where: { memberId } })).toBe(1);
  await expect(
    p.$transaction((tx) =>
      schedule(tx, { ...data, scheduledAt: "2020-01-01T00:00:00Z" }),
    ),
  ).rejects.toMatchObject({ field: "scheduledAt" });
  await expect(
    p.$transaction((tx) => schedule(tx, { ...data, action: "send" })),
  ).rejects.toMatchObject({ message: expect.stringContaining("TEST_EMAIL") });
  await expect(
    p.$transaction((tx) => schedule(tx, { ...data, bookingId: "missing" })),
  ).rejects.toMatchObject({ field: "bookingId" });
  await expect(
    p.$transaction((tx) => schedule(tx, { ...data, campaignId: "missing" })),
  ).rejects.toMatchObject({ field: "campaignId" });
  const m = await queue();
  expect(m.renderedBody).toBe("Hello Test");
  expect(m.bookingId).toBeNull();
  expect(m.membershipId).toBeNull();
  await expect(
    run({
      action: "reschedule",
      id: m.id,
      scheduledAt: "2020-01-01T00:00:00Z",
    }),
  ).rejects.toMatchObject({ field: "scheduledAt" });
  expect((await queue()).id).toBe(m.id);
  await p.scheduledMessage.update({
    where: { id: m.id },
    data: { scheduledAt: new Date() },
  });
  vi.mocked(deliver).mockImplementation(async (_, check) =>
    (await check()) ? { id: code } : { error: "SUPPRESSED" },
  );
  await Promise.all([dispatch(m.id), dispatch(m.id)]);
  expect(deliver).toHaveBeenCalledTimes(1);
  expect(await record("RESEND", code, "email.delivered", code)).toBe(
    "recorded",
  );
  expect(await record("RESEND", code, "email.delivered", code)).toBe(
    "duplicate",
  );
  await record("RESEND", code + "x", "email.failed", code);
  expect(
    (await p.scheduledMessage.findUniqueOrThrow({ where: { id: m.id } }))
      .status,
  ).toBe("DELIVERED");
  data.key = randomUUID();
  const cancel = await queue();
  await run({ action: "cancel", id: cancel.id });
  expect(await dispatch(cancel.id)).toBeUndefined();
  const token = randomBytes(32).toString("hex");
  const consent = await p.consent.findFirstOrThrow({
    where: { memberId, channel: "EMAIL" },
  });
  await p.unsubscribeToken.create({
    data: {
      consentId: consent.id,
      tokenHash: hash(token),
      expiresAt: new Date(Date.now() + 60000),
    },
  });
  const expired = randomBytes(32).toString("hex");
  await p.unsubscribeToken.create({
    data: {
      consentId: consent.id,
      tokenHash: hash(expired),
      expiresAt: new Date(0),
    },
  });
  expect(await unsubscribe(expired)).toBe(false);
  await p.consent.update({
    where: { memberId_channel: { memberId, channel: "WHATSAPP" } },
    data: { granted: true },
  });
  expect(await unsubscribe(token)).toBe(true);
  expect(await unsubscribe(token)).toBe(true);
  expect(
    await p.auditLog.count({
      where: { entityId: consent.id, action: "optOut" },
    }),
  ).toBe(1);
  expect(
    await p.consent.count({
      where: { memberId, channel: "WHATSAPP", granted: true },
    }),
  ).toBe(1);
  expect(await unsubscribe("bad")).toBe(false);
  data.key = randomUUID();
  await expect(queue()).rejects.toMatchObject({
    field: "memberId",
    message: expect.stringContaining("opted in"),
  });
  expect(
    await p.scheduledMessage.count({
      where: { memberId, status: "SCHEDULED" },
    }),
  ).toBe(0);
  expect(
    await p.scheduledMessage.count({
      where: { memberId, status: "OPTED_OUT" },
    }),
  ).toBe(1);
});
test("rate limits stop at three attempts and ambiguous sends stay stopped", async () => {
  const code = randomUUID();
  const m = await p.member.create({
    data: {
      code,
      firstName: "Retry",
      email: "qa@example.invalid",
      consents: { create: { channel: "EMAIL", granted: true } },
      branch: { create: { name: "QA", code, timeZone: "UTC" } },
    },
  });
  const create = () =>
    p.scheduledMessage.create({
      data: {
        memberId: m.id,
        recipient: "qa@example.invalid",
        channel: "EMAIL",
        scheduledAt: new Date(),
        renderedBody: "Retry",
        idempotencyKey: randomUUID(),
      },
    });
  const msg = await create();
  vi.mocked(deliver).mockResolvedValue({ error: "RATE_LIMIT" });
  for (let i = 1; i <= 3; i++) {
    expect((await dispatch(msg.id))?.status).toBe(
      i === 3 ? "FAILED" : "RETRYING",
    );
    if (i < 3) {
      await expect(
        p.$transaction((tx) => manage(tx, { action: "retry", id: msg.id })),
      ).rejects.toThrow("scheduled retry time");
      await p.scheduledMessage.update({
        where: { id: msg.id },
        data: { nextRetryAt: new Date(0) },
      });
      await p.$transaction((tx) => manage(tx, { action: "retry", id: msg.id }));
    }
  }
  expect(await dispatch(msg.id)).toBeUndefined();
  expect(
    await p.messageAttempt.count({ where: { scheduledMessageId: msg.id } }),
  ).toBe(3);
  const recovery = await create();
  const mock = vi.mocked(deliver).mockClear();
  mock
    .mockResolvedValueOnce({
      error: "RATE_LIMIT",
      retryAt: Date.now() + 240000,
    })
    .mockResolvedValueOnce({ id: randomUUID() });
  const before = Date.now();
  expect((await dispatch(recovery.id))?.status).toBe("RETRYING");
  const pending = await p.scheduledMessage.findUniqueOrThrow({
    where: { id: recovery.id },
  });
  expect(pending.nextRetryAt?.getTime()).toBeGreaterThanOrEqual(
    before + 239000,
  );
  expect(await dispatch(recovery.id)).toBeUndefined();
  await p.scheduledMessage.update({
    where: { id: recovery.id },
    data: { nextRetryAt: new Date(Date.now() - 1000) },
  });
  await Promise.all([dispatch(recovery.id), dispatch(recovery.id)]);
  expect(mock).toHaveBeenCalledTimes(2);
  expect(mock.mock.calls[0][0].idempotencyKey).toBe(
    mock.mock.calls[1][0].idempotencyKey,
  );
  expect(
    await p.scheduledMessage.findUniqueOrThrow({ where: { id: recovery.id } }),
  ).toMatchObject({ status: "SENT", attemptCount: 2, nextRetryAt: null });
  expect(await dispatch(recovery.id)).toBeUndefined();
  const interrupted = await create();
  await p.scheduledMessage.update({
    where: { id: interrupted.id },
    data: {
      status: "SENDING",
      attemptCount: 1,
      updatedAt: new Date(0),
      messageAttempts: { create: { attemptNumber: 1, provider: "RESEND" } },
    },
  });
  await sweep();
  expect(
    await p.messageAttempt.findFirst({
      where: { scheduledMessageId: interrupted.id },
    }),
  ).toMatchObject({
    status: "FAILED",
    errorCode: "UNCERTAIN",
    finishedAt: expect.any(Date),
  });
  expect(await dispatch(interrupted.id)).toBeUndefined();
  for (const event of ["email.suppressed", "email.failed", "email.bounced"]) {
    const queued = await create(),
      providerId = randomUUID();
    mock.mockResolvedValueOnce({ id: providerId });
    await dispatch(queued.id);
    await record("RESEND", randomUUID(), event, providerId);
    await record("RESEND", randomUUID(), "email.delivered", providerId);
    expect(
      await p.scheduledMessage.findUniqueOrThrow({ where: { id: queued.id } }),
    ).toMatchObject({ status: "FAILED", errorCode: event });
    expect(await dispatch(queued.id)).toBeUndefined();
  }
  const uncertain = await create();
  vi.mocked(deliver).mockRejectedValueOnce(Error());
  expect((await dispatch(uncertain.id))?.error).toBe("UNCERTAIN");
  expect(await dispatch(uncertain.id)).toBeUndefined();
});
test("adapter reads database UTC timestamps without local offset", async () => {
  const [row] = await p.$queryRaw<{ current: Date }[]>`SELECT now() AS current`;
  expect(Math.abs(Date.now() - row.current.getTime())).toBeLessThan(5000);
});

test("branch rules cover welcome, reminders, expiry, status changes and class cancellations", async () => {
  const code = randomUUID(),
    now = Date.now(),
    later = (minutes: number) => new Date(now + minutes * 60000);
  const branch = await p.branch.create({
    data: { name: "Morning yoga", code, timeZone: "Asia/Kolkata" },
  });
  const branchId = branch.id;
  const template = await p.template.create({
    data: {
      channel: "EMAIL",
      name: code,
      subject: "Schedule",
      body: "Hello {{firstName}}",
      status: "ACTIVE",
    },
  });
  const wa = await p.template.create({
    data: {
      channel: "WHATSAPP",
      name: code,
      body: "Hi {{firstName}}",
      status: "ACTIVE",
      providerTemplateId: "HX" + randomBytes(16).toString("hex"),
    },
  });
  const rules = [
    ["MEMBER_WELCOME", 0],
    ["MEMBER_WELCOME", 60],
    ["MEMBER_WELCOME", 1440],
    ["MEMBER_WELCOME", 4320],
    ["MEMBERSHIP_RENEWAL_REMINDER", -60],
    ["MEMBERSHIP_EXPIRED", 0],
    ["CLASS_BOOKING_CONFIRMED", 0],
    ["CLASS_REMINDER", -60],
    ["CLASS_CANCELLED", 0],
    ["CLASS_BOOKING_CANCELLED", 0],
    ["MEMBER_STATUS_CHANGED", 0],
  ] as const;
  await p.automation.createMany({
    data: rules.map(([trigger, offsetMinutes]) => ({
      branchId,
      trigger,
      offsetMinutes,
      enabled: true,
      name: trigger,
      templateId: offsetMinutes === 60 ? wa.id : template.id,
      updatedAt: later(-10),
    })),
  });
  const member = await p.member.create({
    data: {
      branchId,
      code,
      email: code + "@example.invalid",
      phone: "+1415555" + Math.floor(Math.random() * 9000 + 1000),
      firstName: "June",
      consents: {
        create: [
          { channel: "EMAIL", granted: true },
          { channel: "WHATSAPP", granted: true },
        ],
      },
    },
  });
  const memberId = member.id,
    run = (data: unknown) => p.$transaction((tx) => manage(tx, data));
  const plan = await run({
    action: "plan",
    memberId,
    planName: "Monthly",
    price: 1200,
    expiresAt: later(180).toISOString(),
  });
  const session = await run({
    action: "class",
    branchId,
    name: "Yoga",
    instructorName: "Ari",
    capacity: 1,
    startsAt: later(240).toISOString(),
    endsAt: later(300).toISOString(),
  });
  const booking = await run({
    action: "book",
    memberId,
    sessionId: session.id,
  });
  await expect(
    run({ action: "book", memberId, sessionId: session.id }),
  ).rejects.toThrow("available seats");
  await run({
    action: "campaign",
    branchId,
    name: code,
    templateId: template.id,
  });
  const messages = () =>
    p.scheduledMessage.findMany({
      where: { memberId },
      include: { automation: true },
    });
  await reconcile();
  await reconcile();
  const initial = await messages();
  expect(initial).toHaveLength(8);
  expect(initial.find((m) => m.channel === "WHATSAPP")).toMatchObject({
    contentSid: wa.providerTemplateId,
    contentVariables: { "1": "June" },
  });
  expect(
    initial.find((m) => m.automation?.trigger === "CLASS_REMINDER")
      ?.scheduledAt,
  ).toEqual(later(180));
  expect(
    initial.find((m) => m.automation?.trigger === "MEMBERSHIP_RENEWAL_REMINDER")
      ?.scheduledAt,
  ).toEqual(later(120));
  await run({ action: "cancelClass", id: session.id });
  await reconcile();
  expect(
    (await messages()).filter(
      (m) => m.bookingId === booking.id && m.status === "CANCELLED",
    ),
  ).toHaveLength(2);
  expect(
    (await messages()).some((m) => m.automation?.trigger === "CLASS_CANCELLED"),
  ).toBe(true);
  const second = await run({
    action: "class",
    branchId,
    name: "Flow",
    instructorName: "Ari",
    capacity: 2,
    startsAt: later(360).toISOString(),
    endsAt: later(420).toISOString(),
  });
  const other = await run({ action: "book", memberId, sessionId: second.id });
  await run({ action: "cancelBooking", id: other.id });
  await p.membership.update({
    where: { id: plan.id },
    data: { expiresAt: later(-1) },
  });
  await p.member.update({
    where: { id: memberId },
    data: { statusChangedAt: new Date() },
  });
  await reconcile();
  expect(
    (await p.membership.findUniqueOrThrow({ where: { id: plan.id } })).status,
  ).toBe("EXPIRED");
  const final = await messages();
  expect(
    final.some((m) => m.automation?.trigger === "CLASS_BOOKING_CANCELLED"),
  ).toBe(true);
  expect(
    final.some((m) => m.automation?.trigger === "MEMBER_STATUS_CHANGED"),
  ).toBe(true);
  const expired = final.find(
    (m) =>
      m.automation?.trigger === "MEMBERSHIP_EXPIRED" &&
      m.scheduledAt <= new Date(),
  )!;
  vi.mocked(deliver).mockResolvedValueOnce({ id: randomUUID() });
  expect((await dispatch(expired.id))?.status).toBe("SENT");
  await p.member.update({
    where: { id: memberId },
    data: { status: "INACTIVE" },
  });
  const first = initial.find(
    (m) =>
      m.automation?.trigger === "MEMBER_WELCOME" &&
      m.automation.offsetMinutes === 0,
  )!;
  expect((await dispatch(first.id))?.error).toBe("SUPPRESSED");
  await p.automation.updateMany({
    where: { branchId },
    data: { enabled: false },
  });
});
