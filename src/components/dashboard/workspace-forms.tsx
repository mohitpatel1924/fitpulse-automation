"use client";
import {
  createContext,
  useContext,
  useId,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { fields, render } from "@/lib/messages";
import {
  MorphingButton,
  type MorphingButtonState,
} from "@/components/ui/morphing-button";
import type { snapshot } from "@/services/admin";
import type { integrationReadiness } from "@/services/providers";
type Wire<T> = T extends Date
  ? string
  : T extends number
    ? number
    : T extends object
      ? { [K in keyof T]: Wire<T[K]> }
      : T;
export type Data = Wire<Awaited<ReturnType<typeof snapshot>>> &
  ReturnType<typeof integrationReadiness>;
type Row = Record<string, string | boolean | number | undefined>;
export type Option = string | [string, string];
export const api = "/api/admin/workspace";
export const channels = ["EMAIL", "WHATSAPP"];
type Problem = { field: string; message: string };
const Validation = createContext<Problem | null>(null);
export function Field({
  name,
  label,
  options,
  value = "",
  type = "text",
  optional = false,
  change,
}: {
  name: string;
  label?: string;
  options?: Option[];
  value?: string | number | null;
  type?: string;
  optional?: boolean;
  change?: (s: string) => void;
}) {
  const issue = useContext(Validation);
  const error = issue?.field === name ? issue.message : null;
  const errorId = useId();
  const props = {
    "aria-invalid": !!error,
    "aria-describedby": error ? errorId : undefined,
    name,
    required: !optional,
    defaultValue: value ?? "",
    onChange: (e: { target: { value: string } }) => change?.(e.target.value),
  };
  return (
    <label>
      {label ??
        name
          .replace(/[A-Z]/g, (s) => " " + s.toLowerCase())
          .replace(/^./, (s) => s.toUpperCase())}
      {options ? (
        <select {...props}>
          <option value="">{optional ? "All / none" : "Choose…"}</option>
          {options.map((o) => {
            const [id, title] = typeof o === "string" ? [o, o] : o;
            return (
              <option key={id} value={id}>
                {title}
              </option>
            );
          })}
        </select>
      ) : type === "textarea" ? (
        <textarea {...props} rows={5} />
      ) : (
        <input
          {...props}
          type={type}
          step={type === "number" ? "any" : undefined}
        />
      )}
      {error && (
        <span
          className="text-sm text-red-600 dark:text-red-400"
          id={errorId}
          role="alert"
        >
          {error}
        </span>
      )}
    </label>
  );
}
export function Save({
  action,
  params = {},
  label = "Save",
  children,
  confirm,
}: {
  action: string;
  params?: Row;
  label?: string;
  children?: ReactNode;
  confirm?: string;
}) {
  const [state, set] = useState<MorphingButtonState>("idle");
  const [problem, report] = useState<Problem | null>(null);
  const [result, show] = useState("");
  const [key, newKey] = useState(() => crypto.randomUUID());
  const client = useQueryClient();
  return (
    <Validation.Provider value={problem}>
      <form
        onChange={() => {
          if (state === "error") {
            report(null);
            show("");
            set("idle");
          }
        }}
        className={
          children
            ? "grid gap-3 sm:grid-cols-2 items-end"
            : "inline-flex flex-wrap gap-2"
        }
        onSubmit={async (e) => {
          e.preventDefault();
          if (confirm && !window.confirm(confirm)) return;
          const form = e.currentTarget;
          const data: Row = { action, ...params };
          const fail = (field: string, message: string) => {
            const control = form.elements.namedItem(field);
            if (
              control instanceof HTMLElement &&
              control.getAttribute("type") !== "hidden"
            ) {
              report({ field, message });
              control.focus();
            } else show(message);
            set("error");
          };
          report(null);
          show("");
          for (const [k, val] of new FormData(form)) {
            if (typeof val !== "string") continue;
            if (
              ["startsAt", "endsAt", "scheduledAt", "expiresAt"].includes(k)
            ) {
              const time = new Date(val);
              if (!Number.isFinite(time.getTime()))
                return fail(k, "Choose a valid date and time.");
              data[k] = time.toISOString();
            } else data[k] = val;
          }
          for (const check of form.querySelectorAll<HTMLInputElement>(
            'input[type="checkbox"]',
          ))
            data[check.name] = check.checked;
          if (!data.bookingId) delete data.bookingId;
          if (!data.campaignId) delete data.campaignId;
          if (action === "send") data.scheduledAt = new Date().toISOString();
          set("loading");
          show("");
          try {
            const response = await fetch(api, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...data, key }),
            });
            if (response.status === 429) {
              set("error");
              show("Too many changes. Wait a minute.");
              return;
            }
            if (response.status === 401)
              return fail("form", "Sign in again to continue.");
            if (response.status === 403)
              return fail(
                "form",
                "Open the dashboard at the configured AUTH_URL.",
              );
            const r = await response.json();
            if (!response.ok)
              return fail(
                r.field ?? "form",
                r.error ?? "Refresh and try again.",
              );
            show(
              [r.status, r.providerMessageId, r.error, r.warning]
                .filter(Boolean)
                .join(" · "),
            );
            set(response.ok && !r.error ? "success" : "error");
            await client.invalidateQueries({ queryKey: ["workspace"] });
          } catch {
            show("Refresh and check status before retrying.");
            set("error");
          }
        }}
      >
        {children}
        <MorphingButton
          type="submit"
          state={state}
          loadingText={action === "send" ? "Sending" : "Working"}
          successText={
            action === "schedule"
              ? "Scheduled"
              : action === "send"
                ? "Checked"
                : "Saved"
          }
          errorText="Check form"
          className="px-4 py-2 text-sm"
        >
          {label}
        </MorphingButton>
        {(result || state === "success") && (
          <div
            className="col-span-full break-all"
            role={state === "error" ? "alert" : "status"}
          >
            {result}{" "}
            {state === "success" && (
              <button
                type="button"
                onClick={() => {
                  newKey(crypto.randomUUID());
                  set("idle");
                  show("");
                }}
              >
                Done
              </button>
            )}
          </div>
        )}
      </form>
    </Validation.Provider>
  );
}
export function Editor({
  item,
  copy = false,
}: {
  item?: Data["templates"][number];
  copy?: boolean;
}) {
  const [body, setBody] = useState(item?.body ?? "");
  const [subject, setSubject] = useState(item?.subject ?? "");
  const [channel, setChannel] = useState<string>(item?.channel ?? "EMAIL");
  let preview = "";
  try {
    preview = render((channel === "EMAIL" ? subject : "") + "\n" + body, {
      firstName: "Alex",
      lastName: "Demo",
      memberName: "Alex Demo",
      branchName: "Lotus Yoga",
      membershipPlan: "Monthly",
      expiryDate: "12 Jan",
      className: "Flow",
      classDate: "10 Jan",
      classTime: "08:00",
      instructorName: "Sam",
      unsubscribeUrl: "[private link]",
      memberStatus: "ACTIVE",
    });
  } catch {
    preview = "Check your variable names.";
  }
  return (
    <div className="space-y-4">
      <Save action="template" params={{ id: copy ? undefined : item?.id }}>
        <Field name="name" value={(item?.name ?? "") + (copy ? " copy" : "")} />
        <Field
          name="channel"
          options={channels}
          value={channel}
          change={setChannel}
        />
        <Field
          name="status"
          options={["DRAFT", "ACTIVE", "ARCHIVED"]}
          value={copy ? "DRAFT" : (item?.status ?? "DRAFT")}
        />
        {channel === "EMAIL" ? (
          <Field name="subject" value={subject} change={setSubject} />
        ) : (
          <input type="hidden" name="subject" value="" />
        )}
        <Field name="body" type="textarea" value={body} change={setBody} />
        {channel === "WHATSAPP" ? (
          <Field
            name="providerTemplateId"
            label="Approved Content SID (HX…)"
            optional
            value={item?.providerTemplateId}
          />
        ) : (
          <input type="hidden" name="providerTemplateId" value="" />
        )}
      </Save>
      <p className="text-xs text-muted-foreground">
        Variables ·{" "}
        {fields
          .filter((x) => x !== "unsubscribeUrl" || channel === "EMAIL")
          .map((x) => "{{" + x + "}}")
          .join(" ")}
      </p>
      <aside className="rounded-xl bg-primary/10 p-4 whitespace-pre-wrap break-words">
        <b>Live preview · sample</b>
        <br />
        {preview}
      </aside>
    </div>
  );
}
