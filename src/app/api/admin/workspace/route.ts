import { workspaceError } from "@/lib/workspace-error";
import { dispatch, schedule } from "@/services/queue";
import { integrationReadiness, sandboxProblem } from "@/services/providers";
import { authorizeAdmin } from "@/lib/auth/api-auth";
import { db } from "@/lib/db/prisma";
import { limited } from "@/lib/limit";
import { manage, snapshot } from "@/services/admin";
export async function GET() {
  const a = await authorizeAdmin();
  if (!a.authorized) return a.response;
  try {
    return Response.json(
      { ...(await snapshot()), ...integrationReadiness() },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return Response.json({ error: "Database unavailable" }, { status: 503 });
  }
}
export async function POST(req: Request) {
  const a = await authorizeAdmin();
  if (!a.authorized) return a.response;
  if (
    req.headers.get("origin") !==
      new URL(process.env.AUTH_URL || req.url).origin ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return new Response(null, { status: 403 });
  if (limited("admin")) return new Response(null, { status: 429 });
  try {
    const raw = await req.text();
    if (raw.length > 20000)
      return Response.json({ error: "Request too large" }, { status: 413 });
    let input;
    try {
      input = JSON.parse(raw);
    } catch {
      return Response.json({ error: "Invalid JSON body." }, { status: 400 });
    }
    if (!input || typeof input.action !== "string")
      return Response.json(
        { error: "Choose a workspace action." },
        { status: 400 },
      );
    if (input?.action === "send") input.scheduledAt = new Date().toISOString();
    const id = await db().$transaction(
      async (tx) => {
        const result = await (["schedule", "send"].includes(input.action)
          ? schedule(tx, input)
          : manage(tx, input));
        await tx.auditLog.create({
          data: {
            adminId: a.admin.id,
            action: input.action,
            entityType: [
              "schedule",
              "send",
              "reschedule",
              "cancel",
              "retry",
            ].includes(input.action)
              ? "ScheduledMessage"
              : input.action,
            metadata:
              input.action === "consent"
                ? { channel: input.channel, granted: input.granted }
                : undefined,
            entityId: result.id,
          },
        });
        return result.id;
      },
      { isolationLevel: "Serializable" },
    );
    if (input.action === "send") {
      await dispatch(id);
      const message = await db().scheduledMessage.findUniqueOrThrow({
        where: { id },
        include: {
          messageAttempts: {
            include: { messageLog: true },
            orderBy: { attemptNumber: "desc" },
            take: 1,
          },
        },
      });
      return Response.json({
        id,
        status: message.status,
        error: message.errorCode,
        providerMessageId:
          message.messageAttempts[0]?.messageLog?.providerMessageId,
      });
    }
    if (input.action === "schedule") {
      const scheduled = await db().scheduledMessage.findUniqueOrThrow({
        where: { id },
      });
      const issue = sandboxProblem(scheduled);
      return Response.json({
        id,
        warning: issue
          ? "Scheduled. Delivery is currently blocked. " + issue.message
          : undefined,
      });
    }
    return Response.json({ id });
  } catch (error) {
    const { field, message, status } = workspaceError(error);
    return Response.json({ field, error: message }, { status });
  }
}
