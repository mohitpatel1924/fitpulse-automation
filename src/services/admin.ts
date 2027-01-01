import { FieldError } from "@/lib/workspace-error";
import "server-only";
import { z } from "zod";
import { db } from "@/lib/db/prisma";
import type { Prisma, Channel } from "@/generated/prisma/client";
import {
  futureTime,
  email,
  phone,
  variables,
  pending,
  canRetry,
} from "@/lib/messages";
export type Tx = Prisma.TransactionClient;
const text = z.string().trim().min(1).max(150);
const contact = {
  email: z.union([email, z.literal("")]).transform((x) => x || null),
  phone: z.union([phone, z.literal("")]).transform((x) => x || null),
};
const channel = z.enum(["EMAIL", "WHATSAPP"]);
const when = z.iso.datetime().transform((s) => new Date(s));
const actions = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("branch"),
    id: text.optional(),
    code: text,
    name: text,
    address: z.string().max(300),
    timeZone: text.refine((v) => {
      try {
        Intl.DateTimeFormat("en", { timeZone: v });
        return true;
      } catch {
        return false;
      }
    }),
    active: z.boolean(),
    ...contact,
  }),
  z.object({
    action: z.literal("member"),
    id: text.optional(),
    code: text,
    firstName: text,
    lastName: z.string().max(100),
    branchId: text,
    status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED", "ARCHIVED"]),
    ...contact,
  }),
  z.object({
    action: z.literal("template"),
    id: text.optional(),
    name: text,
    channel,
    status: z.enum(["ACTIVE", "DRAFT", "ARCHIVED"]),
    body: z.string().trim().min(1).max(5000),
    subject: z
      .string()
      .trim()
      .max(200)
      .regex(/^[^\r\n]*$/),
    providerTemplateId: z
      .string()
      .trim()
      .regex(/^(HX[a-fA-F0-9]{32})?$/),
  }),
  z.object({
    action: z.literal("consent"),
    memberId: text,
    channel,
    granted: z.boolean(),
    contact: z.string().trim().min(1).max(254),
  }),
  z.object({
    action: z.literal("plan"),
    memberId: text,
    planName: text,
    price: z.coerce.number().nonnegative(),
    expiresAt: when,
  }),
  z.object({
    action: z.literal("class"),
    branchId: text,
    name: text,
    instructorName: text,
    startsAt: when,
    endsAt: when,
    capacity: z.coerce.number().int().positive(),
  }),
  z.object({ action: z.literal("book"), memberId: text, sessionId: text }),
  z.object({
    action: z.enum(["cancelBooking", "cancelClass", "cancel", "retry"]),
    id: text,
  }),
  z.object({
    action: z.literal("reschedule"),
    id: text,
    scheduledAt: when.transform(futureTime),
  }),
  z.object({
    action: z.literal("rule"),
    id: text,
    enabled: z.boolean(),
    offsetMinutes: z.coerce.number().int().min(-525600).max(525600),
    templateId: text,
  }),
  z.object({
    action: z.literal("campaign"),
    name: text,
    templateId: text,
    branchId: text,
  }),
]);
export async function optOut(
  tx: Tx,
  memberId: string,
  channel: Channel,
  source: string,
) {
  const data = { granted: false, revokedAt: new Date(), source };
  const consent = await tx.consent.upsert({
    where: { memberId_channel: { memberId, channel } },
    create: { memberId, channel, ...data },
    update: data,
  });
  if (source === "unsubscribe link" || source === "Twilio STOP")
    await tx.auditLog.create({
      data: {
        adminId: "system",
        action: "optOut",
        entityType: "consent",
        entityId: consent.id,
        metadata: { channel, source },
      },
    });
  await tx.scheduledMessage.updateMany({
    where: { memberId, channel, status: { in: [...pending] } },
    data: { status: "OPTED_OUT" },
  });
}
function fieldsOf<T extends { action: string }>(command: T) {
  const fields: Partial<T> = { ...command };
  delete fields.action;
  return fields as Omit<T, "action">;
}
export async function manage(tx: Tx, input: unknown) {
  const command = actions.parse(input);
  switch (command.action) {
    case "branch": {
      const { id, ...data } = fieldsOf(command);
      return id
        ? tx.branch.update({ where: { id }, data })
        : tx.branch.create({ data });
    }
    case "member": {
      const { id, ...data } = fieldsOf(command);
      if (!data.email && !data.phone)
        throw new FieldError(
          "email",
          "Provide an email address or a phone number.",
        );
      const old = id
        ? await tx.member.findUniqueOrThrow({ where: { id } })
        : null;
      if (!old || old.branchId !== data.branchId) {
        const branch = await tx.branch.findUnique({
          where: { id: data.branchId },
        });
        if (!branch?.active)
          throw new FieldError("branchId", "Choose an active branch.");
      }
      const duplicate = await tx.member.findFirst({
        where: {
          id: { not: id ?? "" },
          OR: [
            ...(data.email
              ? [
                  {
                    email: { equals: data.email, mode: "insensitive" as const },
                  },
                ]
              : []),
            ...(data.phone ? [{ phone: data.phone }] : []),
          ],
        },
      });
      if (duplicate) {
        if (data.email && duplicate.email?.toLowerCase() === data.email)
          throw new FieldError(
            "email",
            "This email belongs to another member. Edit that record instead.",
            409,
          );
        throw new FieldError(
          "phone",
          "This phone belongs to another member. Edit that record instead.",
          409,
        );
      }
      if (!old)
        return tx.member.create({
          data: {
            ...data,
            consents: {
              create: [{ channel: "EMAIL" }, { channel: "WHATSAPP" }],
            },
          },
        });
      if (old.email !== data.email)
        await optOut(tx, old.id, "EMAIL", "contact changed");
      if (old.phone !== data.phone)
        await optOut(tx, old.id, "WHATSAPP", "contact changed");
      return tx.member.update({
        where: { id },
        data: {
          ...data,
          statusChangedAt: old.status !== data.status ? new Date() : undefined,
        },
      });
    }
    case "template": {
      const { id, ...data } = fieldsOf(command);
      if (data.channel === "EMAIL" && !data.subject)
        throw new FieldError("subject", "Enter an email subject.");
      const subjectKeys = variables(data.subject, "subject");
      const bodyKeys = variables(data.body);
      if (subjectKeys.includes("unsubscribeUrl"))
        throw new FieldError(
          "subject",
          "Move {{unsubscribeUrl}} to the email body.",
        );
      if (data.channel === "WHATSAPP" && bodyKeys.includes("unsubscribeUrl"))
        throw new FieldError(
          "body",
          "{{unsubscribeUrl}} is only available in email bodies.",
        );
      const values = {
        ...data,
        variables: [...new Set([...subjectKeys, ...bodyKeys])],
      };
      return id
        ? tx.template.update({ where: { id }, data: values })
        : tx.template.create({ data: values });
    }
    case "consent": {
      const { memberId, channel, granted } = command;
      const m = await tx.member.findUniqueOrThrow({ where: { id: memberId } });
      if (
        granted &&
        command.contact !== (channel === "EMAIL" ? m.email : m.phone)
      )
        throw new FieldError(
          "contact",
          "The member contact changed. Refresh and confirm consent for the current address or number.",
        );
      if (!granted) await optOut(tx, memberId, channel, "administrator");
      else
        await tx.consent.upsert({
          where: { memberId_channel: { memberId, channel } },
          create: {
            memberId,
            channel,
            granted,
            source: "administrator",
            grantedAt: new Date(),
          },
          update: { granted, source: "administrator", grantedAt: new Date() },
        });
      return { id: memberId };
    }
    case "plan": {
      const { memberId, planName, price, expiresAt } = command;
      const { branchId } = await tx.member.findUniqueOrThrow({
        where: { id: memberId },
      });
      if (expiresAt <= new Date())
        throw new FieldError("expiresAt", "Choose a future membership expiry.");
      await tx.scheduledMessage.updateMany({
        where: {
          memberId,
          membershipId: { not: null },
          status: { in: [...pending] },
        },
        data: { status: "CANCELLED", cancelledAt: new Date() },
      });
      await tx.membership.updateMany({
        where: { memberId, status: "ACTIVE" },
        data: { status: "CANCELLED", cancelledAt: new Date() },
      });
      return tx.membership.create({
        data: {
          memberId,
          branchId,
          price,
          planName,
          currency: "INR",
          status: "ACTIVE",
          startsAt: new Date(),
          expiresAt,
        },
      });
    }
    case "class": {
      const data = fieldsOf(command);
      if (data.startsAt <= new Date())
        throw new FieldError("startsAt", "Choose a future class start.");
      if (data.endsAt <= data.startsAt)
        throw new FieldError(
          "endsAt",
          "The class must end after its start time.",
        );
      return tx.classSession.create({ data });
    }
    case "book": {
      const { memberId, sessionId } = command;
      const session = await tx.classSession.findUniqueOrThrow({
        where: { id: sessionId },
      });
      await tx.member.findUniqueOrThrow({
        where: { id: memberId, branchId: session.branchId, status: "ACTIVE" },
      });
      if (
        session.cancelledAt ||
        session.startsAt <= new Date() ||
        session.capacity <=
          (await tx.classBooking.count({
            where: { sessionId, status: "CONFIRMED" },
          }))
      )
        throw new FieldError(
          "sessionId",
          "Choose a future class with available seats that has not been cancelled.",
        );
      return tx.classBooking.create({ data: { memberId, sessionId } });
    }
    case "cancelClass":
      await tx.scheduledMessage.updateMany({
        where: {
          booking: { sessionId: command.id },
          status: { in: [...pending] },
        },
        data: { status: "CANCELLED", cancelledAt: new Date() },
      });
      return tx.classSession.update({
        where: { id: command.id, cancelledAt: null },
        data: { cancelledAt: new Date() },
      });
    case "cancelBooking":
      await tx.scheduledMessage.updateMany({
        where: { bookingId: command.id, status: { in: [...pending] } },
        data: { status: "CANCELLED", cancelledAt: new Date() },
      });
      return tx.classBooking.update({
        where: { id: command.id, status: "CONFIRMED" },
        data: { status: "CANCELLED", cancelledAt: new Date() },
      });
    case "campaign":
      return tx.campaign.create({
        data: {
          name: command.name,
          templateId: command.templateId,
          branchId: command.branchId,
        },
      });
    case "rule": {
      const { id, ...data } = fieldsOf(command);
      await tx.scheduledMessage.updateMany({
        where: { automationId: id, status: { in: [...pending] } },
        data: { status: "CANCELLED", cancelledAt: new Date() },
      });
      return tx.automation.update({ where: { id }, data });
    }
    case "retry": {
      const m = await tx.scheduledMessage.findUniqueOrThrow({
        where: { id: command.id },
      });
      if (m.nextRetryAt && m.nextRetryAt > new Date())
        throw new FieldError("form", "Wait for the scheduled retry time.");
      if (!canRetry(m.errorCode, m.attemptCount, m.maxAttempts))
        throw new FieldError(
          "form",
          "Only rate-limited messages with attempts remaining can be retried.",
        );
      return tx.scheduledMessage.update({
        where: { id: m.id, status: "RETRYING" },
        data: { nextRetryAt: new Date() },
      });
    }
    default:
      return tx.scheduledMessage.update({
        where: {
          id: command.id,
          status: { in: [...pending] },
          ...(command.action === "reschedule"
            ? {
                OR: [
                  { nextRetryAt: null },
                  { nextRetryAt: { lte: command.scheduledAt } },
                ],
              }
            : {}),
        },
        data:
          command.action !== "reschedule"
            ? { status: "CANCELLED", cancelledAt: new Date() }
            : {
                scheduledAt: command.scheduledAt,
                status: "SCHEDULED",
                nextRetryAt: null,
              },
      });
  }
}
export async function snapshot() {
  const p = db();
  const [
    branches,
    members,
    templates,
    rules,
    sessions,
    messages,
    campaigns,
    activity,
  ] = await Promise.all([
    p.branch.findMany({ include: { _count: { select: { members: true } } } }),
    p.member.findMany({
      include: {
        branch: true,
        consents: true,
        memberships: true,
        classBookings: { include: { session: true } },
      },
    }),
    p.template.findMany(),
    p.automation.findMany({
      include: { template: true },
      orderBy: { offsetMinutes: "asc" },
    }),
    p.classSession.findMany(),
    p.scheduledMessage.findMany({
      include: {
        messageAttempts: {
          include: { messageLog: true },
          orderBy: { attemptNumber: "asc" },
        },
      },
      orderBy: { scheduledAt: "desc" },
    }),
    p.campaign.findMany(),
    p.auditLog.findMany({ take: 10, orderBy: { createdAt: "desc" } }),
  ]);
  return {
    branches,
    members,
    templates,
    rules,
    sessions,
    messages,
    campaigns,
    activity,
  };
}
