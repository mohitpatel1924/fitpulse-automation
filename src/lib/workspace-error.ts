import { z } from "zod";

export class FieldError extends Error {
  constructor(
    readonly field: string,
    message: string,
    readonly status = 422,
  ) {
    super(message);
  }
}

const hints: Record<string, string> = {
  email: "Enter a valid email address.",
  phone: "Use an international phone number with + and country code.",
  timeZone: "Enter a valid time zone, such as Asia/Kolkata.",
  providerTemplateId:
    "Leave Content SID blank or enter HX followed by 32 hexadecimal characters.",
  subject: "Use a single-line email subject of 1–200 characters.",
  body: "Enter a message of 1–5,000 characters.",
  scheduledAt: "Choose a valid date and time.",
  key: "Refresh the form to generate a new request ID.",
  status: "Select one of the available statuses.",
  channel: "Choose EMAIL or WHATSAPP.",
};
export function workspaceError(error: unknown) {
  if (error instanceof FieldError) return error;
  if (error instanceof z.ZodError) {
    const issue = error.issues[0];
    const field = String(issue.path[0] ?? "form");
    const label = field.replace(/([A-Z])/g, " $1").toLowerCase();
    return new FieldError(
      field,
      hints[field] ??
        (issue.code === "too_big"
          ? "Shorten " +
            label +
            " to " +
            issue.maximum +
            " characters or fewer."
          : "Enter a valid " + label + "."),
    );
  }
  const db = z
    .object({
      code: z.string(),
      meta: z.object({ modelName: z.string().optional() }).optional(),
    })
    .safeParse(error);
  const code = db.data?.code;
  const model = db.data?.meta?.modelName;
  if (code === "P2002") {
    switch (model) {
      case "Template":
        return new FieldError(
          "name",
          "That template name is already used on this channel. Edit the existing template or choose another name.",
          409,
        );
      case "Member":
        return new FieldError(
          "code",
          "That member code already exists. Edit the existing member or use another code.",
          409,
        );
      case "Branch":
        return new FieldError(
          "code",
          "That branch code already exists. Use another code.",
          409,
        );
      case "ClassBooking":
        return new FieldError(
          "sessionId",
          "This member already has a booking for that class.",
          409,
        );
      default:
        return new FieldError(
          "form",
          "That record already exists. Refresh before trying again.",
          409,
        );
    }
  }
  if (code === "P2025" || code === "P2003")
    return new FieldError(
      "form",
      "The selected record is missing or its status changed. Refresh and check your selection.",
      409,
    );
  if (code === "P2034")
    return new FieldError(
      "form",
      "Another change conflicted with this update. Refresh and try again.",
      409,
    );
  if (error instanceof Error && error.message === "DATABASE_URL required")
    return new FieldError(
      "form",
      "Database connection missing. Set DATABASE_URL and restart FitPulse.",
      503,
    );
  console.error(
    "Workspace write failed",
    code && /^P\d{4}$/.test(code) ? code : "unexpected server error",
  );
  return new FieldError(
    "form",
    "Unable to confirm the update. Refresh and check the record before retrying.",
    500,
  );
}
