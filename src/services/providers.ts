import "server-only";
import { createHash, createHmac } from "node:crypto";
import { Resend } from "resend";
import twilio from "twilio";
import { z } from "zod";
import type { ScheduledMessage } from "@/generated/prisma/client";
import { db } from "@/lib/db/prisma";
import { email, phone } from "@/lib/messages";
const env = process.env;
export const hash = (token: string) =>
  createHash("sha256").update(token).digest("hex");
export function configuration() {
  return {
    Resend: !!(
      env.AUTH_SECRET &&
      env.RESEND_API_KEY &&
      env.RESEND_WEBHOOK_SECRET &&
      email.safeParse(env.RESEND_FROM_EMAIL).success &&
      email.safeParse(env.TEST_EMAIL).success
    ),
    Twilio: !!(
      env.TWILIO_ACCOUNT_SID &&
      env.TWILIO_AUTH_TOKEN &&
      phone.safeParse(env.TWILIO_WHATSAPP_FROM?.replace(/^whatsapp:/, ""))
        .success &&
      phone.safeParse(env.TEST_WHATSAPP).success
    ),
    Inngest: !!(
      env.INNGEST_DEV === "1" ||
      (env.INNGEST_SIGNING_KEY && env.INNGEST_EVENT_KEY)
    ),
    HTTPS: !!env.NEXT_PUBLIC_SITE_URL?.startsWith("https://"),
  };
}
export function allowed(m: ScheduledMessage) {
  const config = configuration();
  return (
    config.HTTPS &&
    (m.channel === "EMAIL"
      ? config.Resend &&
        m.recipient === env.TEST_EMAIL &&
        !!m.renderedSubject &&
        !/[\r\n]/.test(m.renderedSubject)
      : config.Twilio && m.recipient === env.TEST_WHATSAPP && !!m.contentSid)
  );
}
export function classify(status?: number) {
  if (status === 429) return "RATE_LIMIT";
  if (status && status >= 400 && status < 500 && ![408, 409].includes(status))
    return "REJECTED";
  return "UNCERTAIN";
}
export async function deliver(
  m: ScheduledMessage,
  check: () => Promise<boolean>,
) {
  if (!allowed(m)) return { error: "SANDBOX_BLOCKED" };
  const base = new URL(env.NEXT_PUBLIC_SITE_URL!).origin;
  if (m.channel === "WHATSAPP") {
    const client = twilio(env.TWILIO_ACCOUNT_SID!, env.TWILIO_AUTH_TOKEN!, {
      autoRetry: false,
      timeout: 15000,
    });
    if (!(await check())) return { error: "SUPPRESSED" };
    try {
      const result = await client.messages.create({
        to: "whatsapp:" + m.recipient,
        from: "whatsapp:" + env.TWILIO_WHATSAPP_FROM!.replace(/^whatsapp:/, ""),
        contentSid: m.contentSid!,
        contentVariables: JSON.stringify(m.contentVariables ?? {}),
        statusCallback: base + "/api/hooks/twilio",
      });
      return { id: result.sid };
    } catch (err) {
      return {
        error: classify(
          z.object({ status: z.number() }).safeParse(err).data?.status,
        ),
      };
    }
  }
  // A retry must have the same request body for the Resend idempotency key.
  const token = createHmac("sha256", env.AUTH_SECRET!)
    .update("unsubscribe:" + m.id)
    .digest("hex");
  const consent = await db().consent.findUniqueOrThrow({
    where: { memberId_channel: { memberId: m.memberId, channel: "EMAIL" } },
  });
  await db().unsubscribeToken.upsert({
    where: { tokenHash: hash(token) },
    update: {},
    create: {
      tokenHash: hash(token),
      consentId: consent.id,
      expiresAt: new Date(Date.now() + 90 * 86400000),
    },
  });
  const url = base + "/unsubscribe/" + token;
  const body = m.renderedBody.includes("{{unsubscribeUrl}}")
    ? m.renderedBody.replaceAll("{{unsubscribeUrl}}", url)
    : m.renderedBody + "\n\nUnsubscribe: " + url;
  const client = new Resend(env.RESEND_API_KEY);
  if (!(await check())) return { error: "SUPPRESSED" };
  const result = await client.emails.send(
    {
      from: env.RESEND_FROM_EMAIL!,
      to: m.recipient,
      subject: m.renderedSubject!,
      text: body,
      headers: { "List-Unsubscribe": "<" + url + ">" },
    },
    { idempotencyKey: m.idempotencyKey },
  );
  return result.data
    ? { id: result.data.id }
    : { error: classify(result.error?.statusCode ?? undefined) };
}
