import { test, expect, vi, afterAll } from "vitest";
import { randomUUID, randomBytes } from "node:crypto";
import { db } from "@/lib/db/prisma";
import { manage } from "@/services/admin";
import { dispatch, schedule, reconcile } from "@/services/queue";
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
    memberId,
    templateId,
    key: randomUUID(),
    scheduledAt: new Date().toISOString(),
  };
  const queue = () => p.$transaction((tx) => schedule(tx, data));
  await expect(queue()).rejects.toThrow();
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
  const m = await queue();
  expect((await queue()).id).toBe(m.id);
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
  expect(await unsubscribe(token)).toBe(true);
  expect(await unsubscribe(token)).toBe(true);
  expect(await unsubscribe("bad")).toBe(false);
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
    if (i < 3)
      await p.$transaction((tx) => manage(tx, { action: "retry", id: msg.id }));
  }
  expect(await dispatch(msg.id)).toBeUndefined();
  expect(
    await p.messageAttempt.count({ where: { scheduledMessageId: msg.id } }),
  ).toBe(3);
  const uncertain = await create();
  vi.mocked(deliver).mockRejectedValueOnce(Error());
  expect((await dispatch(uncertain.id))?.error).toBe("UNCERTAIN");
  expect(await dispatch(uncertain.id)).toBeUndefined();
});
test("adapter reads database UTC timestamps without local offset", async () => {
  const [row] = await p.$queryRaw<{ current: Date }[]>`SELECT now() AS current`;
  expect(Math.abs(Date.now() - row.current.getTime())).toBeLessThan(5000);
});
