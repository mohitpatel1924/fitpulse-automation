import { FieldError } from "./workspace-error";
import { z } from "zod";
import { parsePhoneNumberFromString } from "libphonenumber-js";
export const phone = z
  .string()
  .trim()
  .regex(/^\+[\d ()-]+$/)
  .transform((v) => {
    const parsed = parsePhoneNumberFromString(v);
    return parsed?.isPossible() ? parsed.number : "";
  })
  .pipe(z.e164());
export const email = z.string().trim().toLowerCase().pipe(z.email());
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
const placeholder = /{{[ \t]*(\w+)[ \t]*}}/g;
export function variables(text: string, field = "body") {
  const names = Array.from(text.matchAll(placeholder), (m) => m[1]);
  if (/[{}]/.test(text.replace(placeholder, "")))
    throw new FieldError(
      field,
      "Use double braces around each variable, such as {{firstName}}.",
    );
  const unknown = names.find((k) => !fields.includes(k));
  if (unknown)
    throw new FieldError(
      field,
      "Unsupported variable {{" +
        unknown.slice(0, 40) +
        "}}. Choose a listed variable and check capitalization.",
    );
  return [...new Set(names)];
}
export function render(
  text: string,
  values: Record<string, string | undefined>,
  field = "body",
) {
  for (const key of variables(text, field)) {
    if (values[key]?.trim()) continue;
    if (key === "membershipPlan" || key === "expiryDate")
      throw new FieldError(
        "templateId",
        "This template needs an active membership. Assign a plan or select a different template.",
      );
    if (["className", "classDate", "classTime", "instructorName"].includes(key))
      throw new FieldError(
        "bookingId",
        "Select a confirmed class booking for this member.",
      );
    throw new FieldError(
      "memberId",
      "The selected member is missing {{" +
        key +
        "}}. Edit the profile or select a different template.",
    );
  }
  return text.replace(placeholder, (_, key) => values[key]!);
}
export function futureTime(date: Date) {
  if (date.getTime() <= Date.now())
    throw new FieldError(
      "scheduledAt",
      "Choose a scheduled time in the future.",
    );
  return date;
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
