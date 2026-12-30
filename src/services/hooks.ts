import { db } from "@/lib/db/prisma";
import { advances } from "@/lib/messages";
import { optOut } from "./admin";
import type { Provider } from "@/generated/prisma/client";
import { hash } from "./providers";
export async function record(
  provider: Provider,
  eventId: string,
  eventType: string,
  providerMessageId: string,
  stopFrom?: string,
) {
  return db().$transaction(async (tx) => {
    const added = await tx.webhookEvent.createMany({
      data: [
        {
          provider,
          eventId,
          eventType,
          providerMessageId,
          payload: { eventType },
        },
      ],
      skipDuplicates: true,
    });
    if (!added.count) return "duplicate";
    const log = await tx.messageLog.findUnique({
      where: { provider_providerMessageId: { provider, providerMessageId } },
      include: { attempt: true },
    });
    const status = ["read", "delivered", "email.delivered"].includes(eventType)
      ? "DELIVERED"
      : [
            "undelivered",
            "failed",
            "email.failed",
            "email.bounced",
            "email.suppressed",
          ].includes(eventType)
        ? "FAILED"
        : null;
    if (stopFrom) {
      const members = await tx.member.findMany({ where: { phone: stopFrom } });
      for (const m of members)
        await optOut(tx, m.id, "WHATSAPP", "Twilio STOP");
    } else if (status) {
      if (!log) throw Error("Unmatched receipt");
      if (advances(log.status, status)) {
        const now = new Date();
        const data = {
          status,
          deliveredAt: status === "DELIVERED" ? now : null,
          failedAt: status === "FAILED" ? now : null,
          errorCode: status === "FAILED" ? eventType : null,
        } as const;
        const changed = await tx.messageLog.updateMany({
          where: { id: log.id, status: "SENT" },
          data,
        });
        if (changed.count)
          await tx.scheduledMessage.updateMany({
            where: { id: log.attempt.scheduledMessageId, status: "SENT" },
            data,
          });
      }
    }
    await tx.webhookEvent.update({
      where: { provider_eventId: { provider, eventId } },
      data: {
        messageLogId: log?.id,
        status: status || stopFrom ? "PROCESSED" : "IGNORED",
        processedAt: new Date(),
      },
    });
    return "recorded";
  });
}
export async function unsubscribe(token: string) {
  if (!/^[a-f0-9]{64}$/.test(token)) return false;
  return db().$transaction(
    async (tx) => {
      const link = await tx.unsubscribeToken.findUnique({
        where: { tokenHash: hash(token) },
        include: { consent: true },
      });
      if (
        !link ||
        link.consent.channel !== "EMAIL" ||
        link.expiresAt <= new Date()
      )
        return false;
      if (link.usedAt) return true;
      if (link.consent.grantedAt && link.consent.grantedAt > link.createdAt)
        return false;
      const used = await tx.unsubscribeToken.updateMany({
        where: { id: link.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      if (used.count)
        await optOut(tx, link.consent.memberId, "EMAIL", "unsubscribe link");
      return true;
    },
    { isolationLevel: "Serializable" },
  );
}
