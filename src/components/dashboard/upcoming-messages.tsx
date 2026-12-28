import {
  CalendarClock,
  Clock3,
  Mail,
  MessageCircle,
} from "lucide-react";
import { upcomingMessages } from "@/data/communication-demo";
import { StatusBadge } from "@/components/common/status-badge";

export function UpcomingMessages() {
  return (
    <section className="min-w-0 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <CalendarClock className="size-5 text-primary" />

            <h2 className="font-heading text-lg font-semibold">
              Upcoming Messages
            </h2>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            Scheduled communication preview
          </p>
        </div>

        <span className="rounded-lg bg-primary/10 px-2.5 py-1 font-mono text-xs font-semibold text-primary">
          {upcomingMessages.length}
        </span>
      </div>

      <div className="mt-6 space-y-3">
        {upcomingMessages.map((message) => {
          const Icon =
            message.channel === "email"
              ? Mail
              : MessageCircle;

          return (
            <article
              key={message.id}
              className="group rounded-xl border border-border bg-background/40 p-4 transition-colors hover:border-primary/30"
            >
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold">
                    {message.subject}
                  </h3>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {message.recipient}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock3 className="size-3.5" />

                  {message.time}
                </div>

                <StatusBadge status={message.status} />
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-5 rounded-xl border border-primary/15 bg-primary/5 p-3">
        <p className="text-xs leading-relaxed text-muted-foreground">
          Sample schedule only. Automated delivery will be
          enabled after the scheduling engine is connected.
        </p>
      </div>
    </section>
  );
}