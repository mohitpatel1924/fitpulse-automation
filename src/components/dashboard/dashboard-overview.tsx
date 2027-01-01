"use client";
import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity, Users, Send, CalendarClock } from "lucide-react";
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { QuickActions } from "./quick-actions";
import { StatCard } from "./stat-card";
import { DashboardLoading } from "./dashboard-loading";
import { dashboardLinks } from "@/config/dashboard";
import { pending, canRetry } from "@/lib/messages";
import { LogoutButton } from "@/components/auth/logout-button";
import "./workspace.css";
import {
  Field,
  Save,
  Editor,
  type Data,
  type Option,
  api,
  channels,
} from "./workspace-forms";
const local = (value: string | null | undefined) =>
  value ? new Date(value).toLocaleString() : "—";
const panel = "rounded-2xl border bg-card p-5 shadow-sm space-y-4 min-w-0";
const grid = "grid gap-4 xl:grid-cols-2";
const statuses = ["ACTIVE", "INACTIVE", "SUSPENDED", "ARCHIVED"];
export function DashboardOverview() {
  const path = usePathname();
  const info = dashboardLinks.find((l) => l.href === path);
  const page = path.split("/").at(-1);
  const [search, query] = useState("");
  const [channel, setChannel] = useState("");
  const [status, setStatus] = useState("");
  const [from, start] = useState("");
  const [to, end] = useState("");
  const [offset, move] = useState(0);
  const {
    data: d,
    error,
    refetch,
  } = useQuery<Data>({
    queryKey: ["workspace"],
    queryFn: async () => {
      const r = await fetch(api, { cache: "no-store" });
      if (!r.ok) throw Error();
      return r.json();
    },
    refetchInterval: 20000,
    refetchOnWindowFocus: true,
    staleTime: 0,
    gcTime: 0,
  });
  if (error)
    return (
      <div role="alert">
        Workspace unavailable. Check database and session.{" "}
        <button onClick={() => refetch()}>Retry</button>
      </div>
    );
  if (!d) return <DashboardLoading />;
  const branches = d.branches.map<Option>((b) => [b.id, b.name]);
  const members = d.members.map<Option>((m) => [
    m.id,
    m.firstName + " " + (m.lastName ?? "") + " · " + m.code,
  ]);
  const templates = d.templates
    .filter((t) => t.status === "ACTIVE")
    .map<Option>((t) => [t.id, t.name + " · " + t.channel]);
  const matches = (...values: unknown[]) =>
    values.join(" ").toLowerCase().includes(search.toLowerCase());
  const filter = (s: string, c: string) =>
    (!status || status === s) && (!channel || channel === c);
  const messages = d.messages.filter(
    (m) =>
      matches(m.recipient, m.renderedSubject, m.renderedBody, m.errorCode) &&
      filter(m.status, m.channel) &&
      (!from || new Date(m.scheduledAt) >= new Date(from + "T00:00")) &&
      (!to || new Date(m.scheduledAt) <= new Date(to + "T23:59:59.999")),
  );
  const upcoming = messages
    .filter((m) => pending.some((v) => v === m.status))
    .reverse();
  const sent = messages.filter((m) => m.sentAt).length;
  const delivered = messages.filter((m) => m.status === "DELIVERED").length;
  const trend: Record<
    string,
    { day: string; EMAIL: number; WHATSAPP: number }
  > = {};
  for (const m of [...messages].reverse()) {
    const day = new Date(m.scheduledAt).toLocaleDateString();
    trend[day] ??= { day, EMAIL: 0, WHATSAPP: 0 };
    trend[day][m.channel]++;
  }
  function list<T extends { id: string }>(
    rows: T[],
    view: (row: T) => ReactNode,
  ) {
    return rows.length ? (
      <>
        <div className={grid}>
          {rows.slice(offset, offset + 10).map((row) => (
            <article className={panel} key={row.id}>
              {view(row)}
            </article>
          ))}
        </div>
        <div className="flex gap-3 items-center">
          <button disabled={!offset} onClick={() => move(offset - 10)}>
            Previous
          </button>
          {offset + 1}–{Math.min(offset + 10, rows.length)} of {rows.length}
          <button
            disabled={offset + 10 >= rows.length}
            onClick={() => move(offset + 10)}
          >
            Next
          </button>
        </div>
      </>
    ) : (
      <p className={panel}>No matching records yet.</p>
    );
  }
  const compose = (test = false) => (
    <Save
      action={test ? "send" : "schedule"}
      label={test ? "Send sandbox test" : "Schedule"}
      confirm={
        test ? "Send to the authorized sandbox recipient now?" : undefined
      }
    >
      <Field name="memberId" label="Member" options={members} />
      <Field name="templateId" label="Template" options={templates} />
      <Field
        name="bookingId"
        label="Class booking"
        optional
        options={d.members.flatMap((m) =>
          m.classBookings.map<[string, string]>((b) => [
            b.id,
            m.code + " · " + b.session.name,
          ]),
        )}
      />
      {!test && (
        <>
          <Field
            name="campaignId"
            label="Campaign"
            optional
            options={d.campaigns.map((c) => [c.id, c.name])}
          />
          <Field name="scheduledAt" type="datetime-local" />
        </>
      )}
    </Save>
  );
  const edit = (row?: Data["members"][number] | Data["branches"][number]) => (
    <Save
      action={page === "branches" ? "branch" : "member"}
      params={{ id: row?.id }}
    >
      <Field name="code" value={row?.code} />
      {page === "branches" ? (
        <>
          <Field name="name" value={row && "name" in row ? row.name : ""} />
          <Field
            name="address"
            optional
            value={row && "address" in row ? row.address : ""}
          />
          <Field
            name="timeZone"
            value={row && "timeZone" in row ? row.timeZone : "Asia/Kolkata"}
          />
          <label>
            <input
              type="checkbox"
              name="active"
              defaultChecked={row && "active" in row ? row.active : true}
            />{" "}
            Active
          </label>
        </>
      ) : (
        <>
          <Field
            name="firstName"
            value={row && "firstName" in row ? row.firstName : ""}
          />
          <Field
            name="lastName"
            optional
            value={row && "lastName" in row ? row.lastName : ""}
          />
          <Field
            name="branchId"
            label="Branch"
            options={branches}
            value={row && "branchId" in row ? row.branchId : ""}
          />
          <Field
            name="status"
            options={statuses}
            value={row && "status" in row ? row.status : "ACTIVE"}
          />
        </>
      )}
      <Field name="email" type="email" optional value={row?.email} />
      <Field
        name="phone"
        label="Phone (+country code)"
        optional
        value={row?.phone}
      />
    </Save>
  );
  const config = (
    <section className={panel}>
      <h2>Sandbox configuration</h2>
      {Object.entries(d.config).map(([k, v]) => (
        <p key={k}>
          {k} · {v ? "Configured" : "Missing configuration"}
          {(k === "Resend" || k === "Twilio") &&
            d.configIssues[k].map(({ field, reason }) => (
              <span
                key={field}
                className="block text-xs text-muted-foreground mt-1"
              >
                {reason} · <code>{field}</code>
              </span>
            ))}
        </p>
      ))}
      <small>
        Configuration only. Confirm acceptance and delivery separately.
      </small>
    </section>
  );
  const charts = ["dashboard", "analytics"].includes(page!);
  const history = ["scheduled", "messages", "failed"].includes(page!);
  const rows =
    page === "scheduled"
      ? upcoming
      : page === "failed"
        ? messages.filter(
            (m) => m.status === "FAILED" || m.status === "RETRYING",
          )
        : messages;
  return (
    <div className="workspace space-y-6">
      <header className="flex flex-wrap gap-4 justify-between items-center">
        <div>
          <p className="uppercase tracking-widest text-xs text-primary">
            FitPulse / Sandbox
          </p>
          <h1 className="mt-2 text-3xl font-bold">
            {info?.title ?? "Failed messages"}
          </h1>
        </div>
        <nav className="flex flex-wrap gap-4">
          <Link href="/dashboard/scheduled">Schedule message</Link>
          <Link href="/dashboard/failed">Failures</Link>
          <Link href="/dashboard/integrations">Test delivery</Link>
        </nav>
      </header>
      {!["settings", "integrations"].includes(page!) && (
        <div
          className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5"
          onChange={() => move(0)}
        >
          <Field name="search" optional change={query} />
          {(charts || history || page === "templates") && (
            <Field
              name="channel"
              optional
              options={channels}
              change={setChannel}
            />
          )}
          {page !== "campaigns" && (
            <Field
              name="status"
              optional
              change={setStatus}
              options={
                page === "templates"
                  ? ["DRAFT", "ACTIVE", "ARCHIVED"]
                  : charts || history
                    ? [...new Set(d.messages.map((m) => m.status))]
                    : page === "branches" || page === "automations"
                      ? ["Active", "Inactive"]
                      : statuses
              }
            />
          )}
          {(charts || history) && (
            <>
              <Field name="from" type="date" optional change={start} />
              <Field name="to" type="date" optional change={end} />
            </>
          )}
        </div>
      )}
      {charts && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Members"
              value={String(d.members.length)}
              description={
                d.members.filter((m) => m.status === "ACTIVE").length +
                " active"
              }
              icon={Users}
            />
            <StatCard
              title="Accepted"
              value={String(sent)}
              description={delivered + " delivered"}
              icon={Send}
            />
            <StatCard
              title="Delivery rate"
              value={sent ? ((delivered * 100) / sent).toFixed(1) + "%" : "—"}
              description={
                messages.filter((m) => m.status === "FAILED").length + " failed"
              }
              icon={Activity}
            />
            <StatCard
              title="Upcoming"
              value={String(upcoming.length)}
              description="Including retries"
              icon={CalendarClock}
            />
          </div>
          <div className={grid}>
            <section className={panel}>
              <h2>Messages by scheduled date</h2>
              {channels.map((c) => (
                <span className="mr-4" key={c}>
                  {c} · {messages.filter((m) => m.channel === c).length}
                </span>
              ))}
              {messages.length ? (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={Object.values(trend)}>
                    <XAxis dataKey="day" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="EMAIL" fill="#4ade80" />
                    <Bar dataKey="WHATSAPP" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p>No messages in this range.</p>
              )}
            </section>
            <section className={panel}>
              <h2>Up next</h2>
              {upcoming.slice(0, 5).map((m) => (
                <p key={m.id}>
                  {local(m.scheduledAt)} · {m.recipient}
                </p>
              ))}
              {!upcoming.length && "Queue empty"}
            </section>
            <QuickActions />
            {config}
            <section className={panel}>
              <h2>Recent admin activity</h2>
              {d.activity.map((a) => (
                <p key={a.id}>
                  {local(a.createdAt)} · {a.action}
                </p>
              ))}
              {!d.activity.length && "No changes recorded."}
            </section>
          </div>
        </>
      )}
      {page === "branches" && (
        <>
          <details className={panel}>
            <summary>New branch</summary>
            {edit()}
          </details>
          {list(
            d.branches.filter(
              (b) =>
                matches(b.name, b.code) &&
                (!status || status === (b.active ? "Active" : "Inactive")),
            ),
            (b) => (
              <>
                <h2>{b.name}</h2>
                <p>
                  {b.code} · {b.active ? "Active" : "Inactive"} ·{" "}
                  {b._count.members} members
                </p>
                <p>
                  {b.address} {b.phone} {b.email}
                </p>
                <details>
                  <summary>Edit branch</summary>
                  {edit(b)}
                </details>
              </>
            ),
          )}
        </>
      )}
      {page === "members" && (
        <>
          <details className={panel}>
            <summary>New member</summary>
            {edit()}
          </details>
          <details className={panel}>
            <summary>Class schedule</summary>
            <Save action="class" label="Create class">
              <Field name="branchId" label="Branch" options={branches} />
              <Field name="name" />
              <Field name="instructorName" />
              <Field name="capacity" type="number" />
              <Field name="startsAt" type="datetime-local" />
              <Field name="endsAt" type="datetime-local" />
            </Save>
            {d.sessions.map((s) => (
              <div key={s.id}>
                {s.name} · {local(s.startsAt)}{" "}
                {s.cancelledAt ? (
                  "Cancelled"
                ) : (
                  <Save
                    action="cancelClass"
                    label="Cancel class"
                    confirm="Cancel this class?"
                    params={{ id: s.id }}
                  />
                )}
              </div>
            ))}
          </details>
        </>
      )}
      {["members", "consent"].includes(page!) &&
        list(
          d.members.filter(
            (m) =>
              matches(
                m.firstName,
                m.lastName,
                m.code,
                m.branch.name,
                m.email,
                m.phone,
              ) &&
              (!status || status === m.status),
          ),
          (m) => (
            <>
              <h2>
                {m.firstName} {m.lastName}
              </h2>
              <p>
                {m.code} · {m.branch.name} · {m.status}
              </p>
              <p>
                {m.email} {m.phone}
              </p>
              {channels.map((channel) => {
                const c = m.consents.find((c) => c.channel === channel);
                const contact = channel === "EMAIL" ? m.email : m.phone;
                return (
                  <div key={channel} className="space-y-2">
                    <p>
                      {channel} · {c?.granted ? "Opted in" : "Off"} ·{" "}
                      {c?.source}{" "}
                      {local(c?.granted ? c.grantedAt : c?.revokedAt)}
                    </p>
                    {contact && (
                      <Save
                        action="consent"
                        params={{
                          memberId: m.id,
                          channel,
                          granted: !c?.granted,
                          contact,
                        }}
                        label={
                          c?.granted ? "Revoke " + channel : "Grant " + channel
                        }
                        confirm={
                          c?.granted
                            ? "Revoke consent and suppress pending messages?"
                            : "Has this customer explicitly opted in?"
                        }
                      />
                    )}
                  </div>
                );
              })}
              {page === "members" && (
                <>
                  <details>
                    <summary>Edit member</summary>
                    {edit(m)}
                  </details>
                  <details>
                    <summary>Memberships and bookings</summary>
                    {m.memberships.map((p) => (
                      <p key={p.id}>
                        {p.planName} · {String(p.price)} {p.currency} ·{" "}
                        {p.status} · {local(p.expiresAt)}
                      </p>
                    ))}
                    <Save
                      action="plan"
                      params={{ memberId: m.id }}
                      confirm="Replace the current active plan?"
                      label="Renew plan"
                    >
                      <Field name="planName" />
                      <Field name="price" type="number" />
                      <Field name="expiresAt" type="datetime-local" />
                    </Save>
                    {m.classBookings.map((b) => (
                      <div key={b.id}>
                        {b.session.name} ·{" "}
                        {b.session.cancelledAt ? "Cancelled" : b.status}{" "}
                        {b.status === "CONFIRMED" && !b.session.cancelledAt && (
                          <Save
                            action="cancelBooking"
                            params={{ id: b.id }}
                            label="Cancel booking"
                            confirm="Cancel booking?"
                          />
                        )}
                      </div>
                    ))}
                    <Save
                      action="book"
                      label="Book class"
                      params={{ memberId: m.id }}
                    >
                      <Field
                        name="sessionId"
                        label="Class"
                        options={d.sessions
                          .filter((s) => !s.cancelledAt)
                          .map((s) => [s.id, s.name + " " + local(s.startsAt)])}
                      />
                    </Save>
                  </details>
                  <details>
                    <summary>Communication history</summary>
                    {d.messages
                      .filter((x) => x.memberId === m.id)
                      .map((x) => (
                        <p key={x.id}>
                          {local(x.scheduledAt)} · {x.channel} · {x.status}
                        </p>
                      ))}
                  </details>
                </>
              )}
            </>
          ),
        )}
      {page === "templates" && (
        <>
          <details className={panel}>
            <summary>New template</summary>
            <Editor />
          </details>
          {list(
            d.templates.filter(
              (t) => filter(t.status, t.channel) && matches(t.name, t.body),
            ),
            (t) => (
              <>
                <h2>{t.name}</h2>
                <p>
                  {t.channel} · {t.status}
                </p>
                <p>{t.body}</p>
                <details>
                  <summary>Edit and preview</summary>
                  <Editor item={t} />
                </details>
                <details>
                  <summary>Duplicate</summary>
                  <Editor item={t} copy />
                </details>
              </>
            ),
          )}
        </>
      )}
      {page === "automations" &&
        list(
          d.rules.filter(
            (r) =>
              matches(r.name, r.trigger) &&
              (!status || status === (r.enabled ? "Active" : "Inactive")),
          ),
          (r) => (
            <div className="border-l-2 border-primary pl-4 space-y-3">
              <h2>{r.name}</h2>
              <p>
                {r.trigger} · {r.offsetMinutes} min · {r.template.channel}
              </p>
              <Save action="rule" params={{ id: r.id }}>
                <Field
                  name="templateId"
                  label="Template"
                  value={r.templateId}
                  options={templates}
                />
                <Field
                  name="offsetMinutes"
                  value={r.offsetMinutes}
                  type="number"
                />
                <label>
                  <input
                    type="checkbox"
                    name="enabled"
                    defaultChecked={r.enabled}
                  />{" "}
                  Enabled
                </label>
              </Save>
            </div>
          ),
        )}
      {page === "campaigns" && (
        <>
          <div className={panel}>
            <h2>New campaign</h2>
            <Save action="campaign">
              <Field name="name" />
              <Field name="branchId" options={branches} label="Branch" />
              <Field name="templateId" options={templates} label="Template" />
            </Save>
          </div>
          {list(
            d.campaigns.filter((c) => matches(c.name)),
            (c) => (
              <>
                <h2>{c.name}</h2>
                <p>
                  {d.messages.filter((m) => m.campaignId === c.id).length}{" "}
                  scheduled records
                </p>
                <Link href="/dashboard/scheduled">Assign a message</Link>
              </>
            ),
          )}
        </>
      )}
      {page === "scheduled" && (
        <div className={panel}>
          <h2>Schedule in your local time</h2>
          {compose()}
        </div>
      )}
      {history && (
        <>
          <a
            download="fitpulse.csv"
            href={
              "data:text/csv;charset=utf-8," +
              encodeURIComponent(
                [
                  "Scheduled UTC,Channel,Status,Attempts",
                  ...rows.map((m) =>
                    [m.scheduledAt, m.channel, m.status, m.attemptCount].join(
                      ",",
                    ),
                  ),
                ].join("\n"),
              )
            }
          >
            Export CSV
          </a>
          {list(rows, (m) => (
            <>
              <h2>{m.renderedSubject || m.channel}</h2>
              <p>
                {m.recipient} · {m.channel}
              </p>
              <p>
                {local(m.scheduledAt)} · <strong>{m.status}</strong>{" "}
                {m.errorCode}
              </p>
              {m.errorCode === "UNCERTAIN" && (
                <p>
                  Check provider history before any new send. Automatic retries
                  stopped.
                </p>
              )}
              <details>
                <summary>Message and attempts ({m.attemptCount})</summary>
                <p>{m.renderedBody}</p>
                {m.messageAttempts.map((a) => (
                  <p key={a.id}>
                    {local(a.startedAt)} · {a.provider} · {a.status}{" "}
                    {a.errorCode} {a.messageLog?.providerMessageId}
                  </p>
                ))}
                <p>
                  Accepted {local(m.sentAt)} · Delivered {local(m.deliveredAt)}{" "}
                  · Failed {local(m.failedAt)}
                </p>
              </details>
              {pending.some((s) => s === m.status) && (
                <>
                  <Save
                    action="cancel"
                    params={{ id: m.id }}
                    label="Cancel"
                    confirm="Cancel this message?"
                  />
                  <Save
                    action="reschedule"
                    params={{ id: m.id }}
                    label="Reschedule"
                  >
                    <Field name="scheduledAt" type="datetime-local" />
                  </Save>
                </>
              )}
              {m.status === "RETRYING" && m.nextRetryAt && (
                <p>Next retry {local(m.nextRetryAt)}</p>
              )}
              {m.status === "RETRYING" &&
                canRetry(m.errorCode, m.attemptCount, m.maxAttempts) && (
                  <Save
                    action="retry"
                    label="Retry now"
                    params={{ id: m.id }}
                  />
                )}
            </>
          ))}
        </>
      )}
      {page === "integrations" && (
        <div className={grid}>
          {config}
          <div className={panel}>
            <h2>Test delivery</h2>
            <p>
              Only allowlisted, opted-in recipients. WhatsApp requires a sandbox
              Content SID.
            </p>
            {compose(true)}
          </div>
        </div>
      )}
      {page === "settings" && (
        <div className={grid}>
          {config}
          <div className={panel}>
            <h2>Administrator session</h2>
            <p>
              Local time zone ·{" "}
              {Intl.DateTimeFormat().resolvedOptions().timeZone}
            </p>
            <LogoutButton />
          </div>
        </div>
      )}
    </div>
  );
}
