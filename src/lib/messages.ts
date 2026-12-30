import { z } from "zod";
import { parsePhoneNumberFromString } from "libphonenumber-js";
export const phone = z
  .string()
  .trim()
  .regex(/^\+[\d ()-]+$/)
  .transform((v) => parsePhoneNumberFromString(v)?.number ?? "")
  .pipe(z.e164());
export const email = z.email().toLowerCase();
export const fields = [
  "firstName",
  "lastName",
  "memberName",
  "branchName",
  "memberStatus",
  "membershipPlan",
  "expiryDate",
  "className",
  "classDate",
  "classTime",
  "instructorName",
  "unsubscribeUrl",
];
export function variables(text: string) {
  const names = Array.from(text.matchAll(/{{(\w+)}}/g), (m) => m[1]);
  if (
    names.some((k) => !fields.includes(k)) ||
    /[{}]/.test(text.replace(/{{\w+}}/g, ""))
  )
    throw Error("Unknown variable");
  return [...new Set(names)];
}
export function render(
  text: string,
  values: Record<string, string | undefined>,
) {
  for (const key of variables(text))
    if (!values[key]) throw Error("Missing " + key);
  return text.replace(/{{(\w+)}}/g, (_, key) => values[key]!);
}
export const pending = ["SCHEDULED", "QUEUED", "RETRYING"] as const;
export const canRetry = (code: string | null, count: number, max: number) =>
  code === "RATE_LIMIT" && count < Math.min(max, 3);
export const backoff = (attempt: number) => 60000 * 2 ** (attempt - 1);
export function advances(current: string, next: string) {
  return (
    current !== next &&
    !["DELIVERED", "FAILED", "OPTED_OUT", "CANCELLED"].includes(current) &&
    ["SENT", "DELIVERED", "FAILED"].includes(next)
  );
}
