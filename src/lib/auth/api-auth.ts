import "server-only";

import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/session";

export async function authorizeAdmin() {
  const admin = await getCurrentAdmin();

  if (!admin) {
    return {
      authorized: false as const,
      response: NextResponse.json(
        {
          success: false,
          message: "Unauthorized access",
        },
        {
          status: 401,
        }
      ),
    };
  }

  return {
    authorized: true as const,
    admin,
  };
}