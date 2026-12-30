import {io} from "next/cache"
import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export const getSession = cache(async () => {
  await io();
  return auth();
});

export async function getCurrentAdmin() {
  const session = await getSession();
  const adminEmail = process.env.ADMIN_EMAIL;

  if (
    !adminEmail ||
    session?.user?.id !== "fitpulse-admin" ||
    session.user.role !== "admin" ||
    session.user.email?.toLowerCase() !== adminEmail.toLowerCase()
  ) {
    return null;
  }

  return session.user;
}

export async function requireAdmin() {
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/login");
  }

  return admin;
}