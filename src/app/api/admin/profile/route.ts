import { NextResponse } from "next/server";
import { authorizeAdmin } from "@/lib/auth/api-auth";

export async function GET() {
  const authorization = await authorizeAdmin();

  if (!authorization.authorized) {
    return authorization.response;
  }

  const { admin } = authorization;

  return NextResponse.json(
    {
      success: true,
      data: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    },
    {
      headers: {
        "Cache-Control": "private, no-store",
      },
    }
  );
}