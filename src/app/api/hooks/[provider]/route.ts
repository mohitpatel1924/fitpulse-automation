import { Resend } from "resend";
import twilio from "twilio";
import { record } from "@/services/hooks";
import { z } from "zod";
export async function POST(
  req: Request,
  { params }: RouteContext<"/api/hooks/[provider]">,
) {
  const { provider } = await params;
  const env = process.env;
  const raw = await req.text();
  if (raw.length > 128000) return new Response(null, { status: 413 });
  let task: Parameters<typeof record>;
  try {
    if (
      provider === "resend" &&
      env.RESEND_WEBHOOK_SECRET &&
      env.RESEND_API_KEY
    ) {
      const headers = {
        id: req.headers.get("svix-id")!,
        timestamp: req.headers.get("svix-timestamp")!,
        signature: req.headers.get("svix-signature")!,
      };
      const event = new Resend(env.RESEND_API_KEY).webhooks.verify({
        headers,
        payload: raw,
        webhookSecret: env.RESEND_WEBHOOK_SECRET,
      });
      if (!("email_id" in event.data))
        return new Response(null, { status: 204 });
      task = ["RESEND", headers.id, event.type, event.data.email_id];
    } else if (
      provider === "twilio" &&
      env.TWILIO_AUTH_TOKEN &&
      env.NEXT_PUBLIC_SITE_URL
    ) {
      const url = new URL("/api/hooks/twilio", env.NEXT_PUBLIC_SITE_URL).href;
      const form = Object.fromEntries(new URLSearchParams(raw));
      if (
        !twilio.validateRequest(
          env.TWILIO_AUTH_TOKEN,
          req.headers.get("x-twilio-signature") ?? "",
          url,
          form,
        ) ||
        form.AccountSid !== env.TWILIO_ACCOUNT_SID
      )
        throw Error();
      const sid = z
        .string()
        .regex(/^(SM|MM)[a-fA-F0-9]{32}$/)
        .parse(form.MessageSid);
      const stop =
        /^(STOP|STOPALL|UNSUBSCRIBE|CANCEL|END|QUIT|REVOKE|OPTOUT)$/i.test(
          form.Body?.trim(),
        ) || form.OptOutType === "STOP";
      const type = stop ? "STOP" : form.MessageStatus || "inbound";
      task = [
        "TWILIO",
        sid + "-" + type,
        type,
        sid,
        stop ? z.e164().parse(form.From.replace(/^whatsapp:/, "")) : undefined,
      ];
    } else throw Error();
  } catch {
    return new Response(null, { status: 403 });
  }
  try {
    await record(...task);
    return new Response("<Response/>", {
      headers: { "Content-Type": "text/xml" },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
