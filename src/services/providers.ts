import "server-only";
import { createHash, createHmac } from "node:crypto";
import { Resend } from "resend";
import twilio from "twilio";
import { z } from "zod";
import type { ScheduledMessage } from "@/generated/prisma/client";
import { db } from "@/lib/db/prisma";
import { FieldError } from "@/lib/workspace-error";
import { email, phone } from "@/lib/messages";

export const hash = (token: string) =>
  createHash("sha256").update(token).digest("hex");
export function validSender(value: string | undefined) {
  if (!value || /[\r\n]/.test(value)) return false;
  const address = /^[^<>,;]+\s+<([^<>]+)>$/.exec(value)?.[1] ?? value;
  return z.email().safeParse(address).success;
}
const required = z.string().trim().min(1);
const resendConfig = z.object({
  AUTH_SECRET: required,
  RESEND_API_KEY: required,
  RESEND_WEBHOOK_SECRET: required,
  RESEND_FROM_EMAIL: z.string().refine(validSender),
  TEST_EMAIL: email,
});
const twilioConfig = z.object({
  TWILIO_ACCOUNT_SID: required,
  TWILIO_AUTH_TOKEN: required,
  TWILIO_WHATSAPP_FROM: z
    .string()
    .transform((value) => value.replace(/^whatsapp:/, ""))
    .pipe(phone),
  TEST_WHATSAPP: phone,
});

function invalidFields(schema: z.ZodObject, env: NodeJS.ProcessEnv) {
  const result = schema.safeParse(env);
  if (result.success) return [];
  return [
    ...new Set(result.error.issues.map((issue) => String(issue.path[0]))),
  ].map((field) => ({
    field,
    reason: env[field]?.trim() ? "Invalid" : "Missing",
  }));
}

// Only field names and readiness flags may cross the admin API boundary.
export function integrationReadiness() {
  const env = process.env;
  const configIssues = {
    Resend: invalidFields(resendConfig, env),
    Twilio: invalidFields(twilioConfig, env),
  };
  return {
    config: {
      Resend: configIssues.Resend.length === 0,
      Twilio: configIssues.Twilio.length === 0,
      Inngest: !!(
        env.INNGEST_DEV === "1" ||
        (env.INNGEST_SIGNING_KEY && env.INNGEST_EVENT_KEY)
      ),
      HTTPS: !!env.NEXT_PUBLIC_SITE_URL?.startsWith("https://"),
    },
    configIssues,
  };
}
type Destination = Pick<
  ScheduledMessage,
  "channel" | "recipient" | "renderedSubject" | "contentSid"
>;
export function sandboxProblem(m: Destination) {
  const env = process.env;
  const { config } = integrationReadiness();
  if (!config.HTTPS)
    return new FieldError(
      "form",
      "Set NEXT_PUBLIC_SITE_URL to the public HTTPS origin.",
    );
  if (m.channel === "EMAIL") {
    if (!email.safeParse(env.TEST_EMAIL).success)
      return new FieldError(
        "form",
        "Set TEST_EMAIL to the authorized sandbox email and restart FitPulse.",
      );
    if (!config.Resend)
      return new FieldError(
        "form",
        "Check Resend credentials, sender address and webhook signing secret.",
      );
    if (m.recipient !== email.safeParse(env.TEST_EMAIL).data)
      return new FieldError(
        "memberId",
        "This member’s email does not match TEST_EMAIL.",
      );
    if (!m.renderedSubject?.trim() || /[\r\n]/.test(m.renderedSubject))
      return new FieldError("templateId", "Use a valid single-line subject.");
  } else {
    if (!phone.safeParse(env.TEST_WHATSAPP).success)
      return new FieldError(
        "form",
        "Set TEST_WHATSAPP to the authorized joined number and restart FitPulse.",
      );
    if (!config.Twilio)
      return new FieldError(
        "form",
        "Check Twilio credentials and sandbox sender.",
      );
    if (m.recipient !== phone.safeParse(env.TEST_WHATSAPP).data)
      return new FieldError(
        "memberId",
        "This member’s number does not match TEST_WHATSAPP.",
      );
    if (!m.contentSid || !/^HX[a-f0-9]{32}$/i.test(m.contentSid))
      return new FieldError(
        "templateId",
        "Add an approved WhatsApp Content SID to the template.",
      );
  }
  return null;
}
export function allowed(m: Destination) {
  return !sandboxProblem(m);
}
export function classify(status?: number) {
  if (status === 429) return "RATE_LIMIT";
  if (status && status >= 400 && status < 500 && ![408, 409].includes(status))
    return "REJECTED";
  return "UNCERTAIN";
}
function failure(status?: number, header?: string) {
  const error = classify(status);
  if (error !== "RATE_LIMIT" || !header) return { error };
  const retryAt = /^\d+$/.test(header)
    ? Date.now() + Number(header) * 1000
    : Date.parse(header);
  if (Number.isNaN(retryAt)) return { error };
  if (!Number.isFinite(new Date(retryAt).getTime()))
    return { error: "UNCERTAIN" };
  return { error, retryAt };
}

export async function deliver(
  m: ScheduledMessage,
  check: () => Promise<boolean>,
) {
  const env = process.env;
  if (!allowed(m)) return { error: "SANDBOX_BLOCKED" };
  const base = new URL(env.NEXT_PUBLIC_SITE_URL!).origin;
  if (m.channel === "WHATSAPP") {
    const config = twilioConfig.parse(env);
    const client = twilio(config.TWILIO_ACCOUNT_SID, config.TWILIO_AUTH_TOKEN, {
      autoRetry: false,
      timeout: 15000,
    });
    if (!(await check())) return { error: "SUPPRESSED" };
    try {
      const result = await client.messages.create({
        to: "whatsapp:" + m.recipient,
        from: "whatsapp:" + config.TWILIO_WHATSAPP_FROM,
        contentSid: m.contentSid!,
        contentVariables: JSON.stringify(m.contentVariables ?? {}),
        statusCallback: base + "/api/hooks/twilio",
      });
      return { id: result.sid };
    } catch (err) {
      return failure(
        z.object({ status: z.number() }).safeParse(err).data?.status,
        client.httpClient?.lastResponse?.headers?.["retry-after"],
      );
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
    : failure(
        result.error?.statusCode ?? undefined,
        result.headers?.["retry-after"],
      );
}
