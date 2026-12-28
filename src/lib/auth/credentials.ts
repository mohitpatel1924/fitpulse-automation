import "server-only";

import { compare } from "bcryptjs";
import { loginSchema } from "@/validations/auth";

export async function verifyAdminCredentials(
  credentials: unknown
) {
  const result = loginSchema.safeParse(credentials);

  if (!result.success) {
    return null;
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;

  if (!adminEmail || !passwordHash) {
    return null;
  }

  const { email, password } = result.data;

  if (Buffer.byteLength(password, "utf8") > 72) {
    return null;
  }

  const validPassword = await compare(
    password,
    passwordHash
  );

  const validEmail =
    email.toLowerCase() === adminEmail.toLowerCase();

  if (!validEmail || !validPassword) {
    return null;
  }

  return {
    id: "fitpulse-admin",
    name: "Administrator",
    email: adminEmail,
  };
}