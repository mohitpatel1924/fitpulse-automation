import "server-only";
import { db } from "@/lib/db/prisma";
import { pending, backoff, render, variables } from "@/lib/messages";
import type { Tx } from "./admin";
import type {
  Prisma,
  Template,
  Automation,
  Membership,
} from "@/generated/prisma/client";
import { deliver, hash } from "./providers";
import { z } from "zod";
const memberInclude = {
  branch: true,
  consents: true,
  memberships: true,
  classBookings: { include: { session: true } },
} as const;
type Member = Prisma.MemberGetPayload<{ include: typeof memberInclude }>;
type Booking = Member["classBookings"][number];
function compose(
  m: Member,
  t: Template,
  scheduledAt: Date,
  key: string,
  plan?: Membership,
  b?: Booking,
) {
  const recipient = t.channel === "EMAIL" ? m.email : m.phone;
  if (
    !recipient ||
    !m.branch.active ||
    t.status !== "ACTIVE" ||
    !m.consents.some((c) => c.channel === t.channel && c.granted)
  )
    throw Error("No eligible recipient");
  const timeZone = m.branch.timeZone;
  const date = (d?: Date) => d?.toLocaleDateString("en-IN", { timeZone });
  const fields: Record<string, string | undefined> = {
    firstName: m.firstName,
    lastName: m.lastName ?? undefined,
    memberName: [m.firstName, m.lastName].filter(Boolean).join(" "),
    memberStatus: m.status,
    branchName: m.branch.name,
    membershipPlan: plan?.planName,
    expiryDate: date(plan?.expiresAt),
    className: b?.session.name,
    classDate: date(b?.session.startsAt),
    classTime: b?.session.startsAt.toLocaleTimeString("en-IN", { timeZone }),
    instructorName: b?.session.instructorName,
    unsubscribeUrl: "{{unsubscribeUrl}}",
  };
  return {
    memberId: m.id,
    templateId: t.id,
    channel: t.channel,
    recipient,
    scheduledAt,
    idempotencyKey: hash(key),
    membershipId: plan?.id,
    bookingId: b?.id,
    renderedBody: render(t.body, fields),
    renderedSubject: t.subject ? render(t.subject, fields) : null,
    contentSid: t.providerTemplateId || null,
    contentVariables: Object.fromEntries(
      variables(t.body).map((v, i) => [i + 1, fields[v]!]),
    ),
  };
}
export async function schedule(tx: Tx, input: unknown) {
  const c = z
    .object({
      memberId: z.string(),
      templateId: z.string(),
      scheduledAt: z.iso.datetime(),
      key: z.uuid(),
      bookingId: z.string().optional(),
      campaignId: z.string().optional(),
    })
    .parse(input);
  const m = await tx.member.findUniqueOrThrow({
    where: { id: c.memberId, status: "ACTIVE" },
    include: memberInclude,
  });
  const t = await tx.template.findUniqueOrThrow({
    where: { id: c.templateId },
  });
  if (c.campaignId)
    await tx.campaign.findUniqueOrThrow({
      where: { id: c.campaignId, templateId: t.id, branchId: m.branchId },
    });
  const booking = m.classBookings.find((b) => b.id === c.bookingId);
  if (
    c.bookingId &&
    (!booking || booking.status !== "CONFIRMED" || booking.session.cancelledAt)
  )
    throw Error("Invalid booking");
  const plan = t.variables.some((v) =>
    ["expiryDate", "membershipPlan"].includes(v),
  )
    ? m.memberships.find(
        (p) => p.status === "ACTIVE" && p.expiresAt > new Date(),
      )
    : undefined;
  const data = compose(m, t, new Date(c.scheduledAt), c.key, plan, booking);
  return tx.scheduledMessage.upsert({
    where: { idempotencyKey: data.idempotencyKey },
    create: { ...data, campaignId: c.campaignId },
    update: {},
  });
}
function anchor(m: Member, r: Automation, p?: Membership, b?: Booking) {
  if (r.branchId && r.branchId !== m.branchId) return;
  switch (r.trigger) {
    case "MEMBER_WELCOME":
      return m.createdAt;
    case "MEMBER_STATUS_CHANGED":
      return m.statusChangedAt;
    case "MEMBERSHIP_EXPIRED":
    case "MEMBERSHIP_RENEWAL_REMINDER":
      return p?.status === "ACTIVE" ? p.expiresAt : null;
    case "CLASS_CANCELLED":
      return b?.status === "CONFIRMED" ? b.session.cancelledAt : null;
    case "CLASS_BOOKING_CANCELLED":
      return b?.cancelledAt;
    default:
      if (b?.status === "CONFIRMED" && !b.session.cancelledAt)
        return r.trigger === "CLASS_REMINDER"
          ? b.session.startsAt
          : b.createdAt;
  }
}
export async function reconcile() {
  const p = db();
  const rules = await p.automation.findMany({
    where: { enabled: true, template: { status: "ACTIVE" } },
    include: { template: true },
  });
  if (!rules.length) return;
  for (const m of await p.member.findMany({ include: memberInclude })) {
    for (const r of rules) {
      const plans = r.trigger.startsWith("MEMBERSHIP")
        ? m.memberships
        : [undefined];
      const bookings = r.trigger.startsWith("CLASS")
        ? m.classBookings
        : [undefined];
      for (const plan of plans)
        for (const b of bookings) {
          const at = anchor(m, r, plan, b);
          if (!at) continue;
          const due = new Date(at.getTime() + r.offsetMinutes * 60000);
          if (m.status !== "ACTIVE" && r.trigger !== "MEMBER_STATUS_CHANGED")
            continue;
          if (due < r.updatedAt || due.getTime() < Date.now() - 86400000)
            continue;
          const key = [
            r.id,
            r.updatedAt.toISOString(),
            m.id,
            plan?.id,
            b?.id,
            at.toISOString(),
          ].join("/");
          let values;
          try {
            values = compose(m, r.template, due, key, plan, b);
          } catch {
            continue;
          }
          await p.scheduledMessage.upsert({
            where: { idempotencyKey: values.idempotencyKey },
            update: {},
            create: { ...values, automationId: r.id },
          });
        }
    }
  }
}
export async function eligible(id: string) {
  const x = await db().scheduledMessage.findUniqueOrThrow({
    where: { id },
    include: {
      member: { include: memberInclude },
      automation: true,
      membership: true,
      booking: { include: { session: true } },
      template: true,
    },
  });
  const m = x.member,
    r = x.automation,
    b = x.booking,
    p = x.membership;
  if (
    x.status !== "SENDING" ||
    !m.branch.active ||
    !m.consents.some((c) => c.channel === x.channel && c.granted) ||
    x.recipient !== (x.channel === "EMAIL" ? m.email : m.phone)
  )
    return false;
  if (m.status !== "ACTIVE" && r?.trigger !== "MEMBER_STATUS_CHANGED")
    return false;
  if (
    x.template &&
    (x.template.status !== "ACTIVE" ||
      x.template.channel !== x.channel ||
      x.template.updatedAt > x.createdAt)
  )
    return false;
  if (
    p &&
    (p.status !== "ACTIVE" ||
      (r?.trigger === "MEMBERSHIP_RENEWAL_REMINDER" &&
        p.expiresAt <= new Date()))
  )
    return false;
  if (
    b &&
    !r?.trigger.endsWith("CANCELLED") &&
    (b.session.cancelledAt ||
      b.status !== "CONFIRMED" ||
      b.session.startsAt <= new Date())
  )
    return false;
  if (
    r &&
    (!r.enabled ||
      r.updatedAt > x.createdAt ||
      !anchor(m, r, p ?? undefined, b ?? undefined) ||
      (r.trigger === "MEMBER_STATUS_CHANGED" &&
        m.statusChangedAt &&
        m.statusChangedAt > x.createdAt))
  )
    return false;
  return true;
}
function due(): Prisma.ScheduledMessageWhereInput {
  const now = new Date();
  return {
    OR: [
      { status: { in: ["SCHEDULED", "QUEUED"] }, scheduledAt: { lte: now } },
      { status: "RETRYING", nextRetryAt: { lte: now } },
    ],
    attemptCount: { lt: 3 },
  };
}
export async function dispatch(id: string) {
  const p = db();
  const claim = await p.$transaction(async (tx) => {
    const updated = await tx.scheduledMessage.updateMany({
      where: {
        id,
        ...due(),
        AND: { attemptCount: { lt: tx.scheduledMessage.fields.maxAttempts } },
      },
      data: {
        status: "SENDING",
        attemptCount: { increment: 1 },
        nextRetryAt: null,
      },
    });
    if (!updated.count) return;
    const m = await tx.scheduledMessage.findUniqueOrThrow({ where: { id } });
    const a = await tx.messageAttempt.create({
      data: {
        scheduledMessageId: id,
        attemptNumber: m.attemptCount,
        provider: m.channel === "EMAIL" ? "RESEND" : "TWILIO",
      },
    });
    return { m, a };
  });
  if (!claim) return;
  const { m, a } = claim;
  const result = await (async () => {
    if (!(await eligible(id))) return { error: "SUPPRESSED" };
    return deliver(m, () => eligible(id));
  })().catch(() => ({ error: "UNCERTAIN" }));
  const error = "error" in result ? result.error : null;
  const providerMessageId = "id" in result ? result.id : null;
  const retry =
    error === "RATE_LIMIT" && m.attemptCount < Math.min(3, m.maxAttempts);
  const status = providerMessageId
    ? "SENT"
    : retry
      ? "RETRYING"
      : error === "SUPPRESSED"
        ? "CANCELLED"
        : "FAILED";
  const now = new Date();
  await p.$transaction(async (tx) => {
    await tx.messageAttempt.update({
      where: { id: a.id },
      data: {
        status: providerMessageId ? "SUCCEEDED" : "FAILED",
        finishedAt: now,
        errorCode: error,
        messageLog: {
          create: {
            provider: a.provider,
            providerMessageId,
            status,
            errorCode: error,
          },
        },
      },
    });
    await tx.scheduledMessage.update({
      where: { id, status: "SENDING" },
      data: {
        status,
        errorCode: error,
        sentAt: providerMessageId ? now : null,
        failedAt: status === "FAILED" ? now : null,
        nextRetryAt: retry
          ? new Date(Date.now() + backoff(m.attemptCount))
          : null,
      },
    });
  });
  return { id, status, error, providerMessageId };
}
export async function sweep() {
  const p = db();
  await p.scheduledMessage.updateMany({
    where: {
      status: "SENDING",
      updatedAt: { lt: new Date(Date.now() - 900000) },
    },
    data: { status: "FAILED", errorCode: "UNCERTAIN", failedAt: new Date() },
  });
  return p.scheduledMessage.findMany({
    where: { ...due(), status: { in: [...pending] } },
    select: { id: true },
    take: 50,
    orderBy: { scheduledAt: "asc" },
  });
}
