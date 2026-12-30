import { authorizeAdmin } from "@/lib/auth/api-auth";
import { db } from "@/lib/db/prisma";
export async function GET() {
  const a = await authorizeAdmin();
  if (!a.authorized) return a.response;
  try {
    await db().$queryRaw`SELECT 1`;
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}
