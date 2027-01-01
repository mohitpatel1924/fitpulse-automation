import { FieldError } from "@/lib/workspace-error";
import "server-only";
import { db } from "@/lib/db/prisma";
import {
  futureTime,
  email,
  phone,
  pending,
  backoff,
  render,
  variables,
} from "@/lib/messages";
import type { Tx } from "./admin";
import type {
  Prisma,
  Template,
  Automation,
  Membership,
} from "@/generated/prisma/client";
import { deliver, hash, sandboxProblem } from "./providers";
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
  if (!m.branch.active)
    throw new FieldError(
      "memberId",
      "The member’s branch is inactive. Select an active branch.",
    );
  if (t.status !== "ACTIVE")
    throw new FieldError(
      "templateId",
      "Activate this template before scheduling.",
    );
  if (
    !recipient ||
    !(t.channel === "EMAIL" ? email : phone).safeParse(recipient).success
  )
    throw new FieldError(
      "memberId",
      t.channel === "EMAIL"
        ? "Add a valid email to this member."
        : "Add a valid international phone number to this member.",
    );
  if (!m.consents.some((c) => c.channel === t.channel && c.granted))
    throw new FieldError(
      "memberId",
      "This member has not opted in to " +
        (t.channel === "EMAIL" ? "email" : "WhatsApp") +
        ". Record explicit permission on Consent first.",
    );
  if (t.channel === "EMAIL" && !t.subject?.trim())
    throw new FieldError("templateId", "Add an email subject to the template.");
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
    renderedSubject: t.subject ? render(t.subject, fields, "subject") : null,
    contentSid: t.providerTemplateId || null,
    contentVariables: Object.fromEntries(
      variables(t.body).map((v, i) => [i + 1, fields[v]!]),
    ),
  };
}
export async function schedule(tx: Tx, input: unknown) {
  const c = z
    .object({
      action: z.enum(["schedule", "send"]).default("schedule"),
      memberId: z.string().min(1),
      templateId: z.string().min(1),
      scheduledAt: z.iso.datetime(),
      key: z.uuid(),
      bookingId: z.string().optional(),
      campaignId: z.string().optional(),
    })
    .parse(input);
  const at =
    c.action === "send" ? new Date() : futureTime(new Date(c.scheduledAt));
  const m = await tx.member.findUnique({
    where: { id: c.memberId },
    include: memberInclude,
  });
  if (!m || m.status !== "ACTIVE")
    throw new FieldError("memberId", "Select an active member.");
  const t = await tx.template.findUnique({ where: { id: c.templateId } });
  if (!t || t.status !== "ACTIVE")
    throw new FieldError("templateId", "Select an active template.");
  if (
    c.campaignId &&
    !(await tx.campaign.findFirst({
      where: { id: c.campaignId, templateId: t.id, branchId: m.branchId },
    }))
  )
    throw new FieldError(
      "campaignId",
      "Choose a campaign for this branch and template, or leave it blank.",
    );
  const booking = m.classBookings.find((b) => b.id === c.bookingId);
  if (
    c.bookingId &&
    (!booking ||
      booking.status !== "CONFIRMED" ||
      booking.session.cancelledAt ||
      booking.session.startsAt <= at)
  )
    throw new FieldError(
      "bookingId",
      "Select a confirmed booking for this member that starts after the message, or leave it blank.",
    );
  const plan = variables((t.subject ?? "") + " " + t.body).some((v) =>
    ["expiryDate", "membershipPlan"].includes(v),
  )
    ? m.memberships.find(
        (p) => p.status === "ACTIVE" && p.expiresAt > new Date(),
      )
    : undefined;
  const data = compose(m, t, at, c.key, plan, booking);
  const issue = sandboxProblem(data);
  if (c.action === "send" && issue) throw issue;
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
      return p?.status === "EXPIRED" || p?.status === "ACTIVE"
        ? p.expiresAt
        : null;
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
  await p.membership.updateMany({
    where: { status: "ACTIVE", expiresAt: { lte: new Date() } },
    data: { status: "EXPIRED" },
  });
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
    (r?.trigger === "MEMBERSHIP_EXPIRED"
      ? p.expiresAt > new Date() ||
        !["ACTIVE", "EXPIRED"].includes(p.status) ||
        m.memberships.some(
          (other) =>
            other.id !== p.id &&
            other.status === "ACTIVE" &&
            other.expiresAt > new Date(),
        )
      : p.status !== "ACTIVE" || p.expiresAt <= new Date())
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
          ? new Date(
              Math.max(
                Date.now() + backoff(m.attemptCount),
                "retryAt" in result && typeof result.retryAt === "number"
                  ? result.retryAt
                  : 0,
              ),
            )
          : null,
      },
    });
  });
  return { id, status, error, providerMessageId };
}
export async function sweep() {
  const p = db();
  await p.$transaction(async (tx) => {
    const stalled = await tx.scheduledMessage.updateManyAndReturn({
      select: { id: true },
      where: {
        status: "SENDING",
        updatedAt: { lt: new Date(Date.now() - 900000) },
      },
      data: { status: "FAILED", errorCode: "UNCERTAIN", failedAt: new Date() },
    });
    if (stalled.length)
      await tx.messageAttempt.updateMany({
        where: {
          scheduledMessageId: { in: stalled.map((m) => m.id) },
          status: "STARTED",
        },
        data: {
          status: "FAILED",
          errorCode: "UNCERTAIN",
          finishedAt: new Date(),
        },
      });
  });
  return p.scheduledMessage.findMany({
    where: { ...due(), status: { in: [...pending] } },
    select: { id: true },
    take: 50,
    orderBy: { scheduledAt: "asc" },
  });
}
