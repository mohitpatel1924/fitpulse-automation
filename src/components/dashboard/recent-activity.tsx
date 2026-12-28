"use client";

import { useState } from "react";
import {
  Mail,
  MessageCircle,
  History,
  Search,
} from "lucide-react";
import { StatusBadge } from "@/components/common/status-badge";
import {
  recentCommunications,
  type Channel,
} from "@/data/communication-demo";
import { cn } from "@/lib/utils";

type Filter = "all" | Channel;

const filters: { label: string; value: Filter }[] = [
  { label: "All", value: "all" },
  { label: "Email", value: "email" },
  { label: "WhatsApp", value: "whatsapp" },
];

export function RecentActivity() {
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();

  const messages = recentCommunications.filter((message) => {
    const matchesChannel =
      filter === "all" || message.channel === filter;

    const matchesSearch = [
      message.id,
      message.recipient,
      message.subject,
      message.status,
    ].some((value) => value.toLowerCase().includes(query));

    return matchesChannel && matchesSearch;
  });

  return (
    <section className="min-w-0 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <History className="size-5 text-primary" />

            <h2 className="font-heading text-lg font-semibold">
              Recent Activity
            </h2>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            Latest communication activity
          </p>
        </div>

        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">
          Demo records
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-xl border border-border bg-muted/30 p-1">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                filter === item.value
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-52">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search messages..."
            aria-label="Search recent messages"
            className="h-10 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-650px text-left text-sm">
          <caption className="sr-only">
            Recent sample communication records
          </caption>

          <thead className="border-b border-border text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="px-3 py-3 font-medium">
                Recipient
              </th>
              <th scope="col" className="px-3 py-3 font-medium">
                Message
              </th>
              <th scope="col" className="px-3 py-3 font-medium">
                Channel
              </th>
              <th scope="col" className="px-3 py-3 font-medium">
                Status
              </th>
              <th scope="col" className="px-3 py-3 font-medium">
                Time
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {messages.map((message) => {
              const Icon =
                message.channel === "email"
                  ? Mail
                  : MessageCircle;

              return (
                <tr
                  key={message.id}
                  className="transition-colors hover:bg-muted/30"
                >
                  <td className="px-3 py-4">
                    <p className="font-medium">
                      {message.recipient}
                    </p>

                    <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                      {message.id}
                    </p>
                  </td>

                  <td className="px-3 py-4">
                    {message.subject}
                  </td>

                  <td className="px-3 py-4">
                    <div className="flex items-center gap-2">
                      <Icon className="size-4 text-primary" />

                      <span className="text-xs">
                        {message.channel === "email"
                          ? "Email"
                          : "WhatsApp"}
                      </span>
                    </div>
                  </td>

                  <td className="px-3 py-4">
                    <StatusBadge status={message.status} />
                  </td>

                  <td className="whitespace-nowrap px-3 py-4 text-xs text-muted-foreground">
                    {message.time}
                  </td>
                </tr>
              );
            })}

            {messages.length === 0 && (
              <tr>
                <td colSpan={5} className="py-12 text-center text-muted-foreground">
                  No matching messages found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 border-t border-border pt-4">
        <p
          aria-live="polite"
          className="text-xs text-muted-foreground"
        >
          Showing {messages.length} of{" "}
          {recentCommunications.length} sample messages
        </p>
      </div>
    </section>
  );
}