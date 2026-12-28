import { cn } from "@/lib/utils";

export type MessageStatus =
  | "draft"
  | "scheduled"
  | "queued"
  | "sending"
  | "sent"
  | "delivered"
  | "failed"
  | "retrying"
  | "cancelled"
  | "opted_out";

const statusConfig = {
  draft: {
    label: "Draft",
    style: "bg-muted text-muted-foreground",
  },
  scheduled: {
    label: "Scheduled",
    style: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  },
  queued: {
    label: "Queued",
    style: "bg-violet-500/10 text-violet-700 dark:text-violet-400",
  },
  sending: {
    label: "Sending",
    style: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400",
  },
  sent: {
    label: "Sent",
    style: "bg-green-500/10 text-green-700 dark:text-green-400",
  },
  delivered: {
    label: "Delivered",
    style: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
  failed: {
    label: "Failed",
    style: "bg-rose-500/10 text-rose-700 dark:text-rose-400",
  },
  retrying: {
    label: "Retrying",
    style: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  },
  cancelled: {
    label: "Cancelled",
    style: "bg-muted text-muted-foreground",
  },
  opted_out: {
    label: "Opted out",
    style: "bg-rose-500/10 text-rose-700 dark:text-rose-400",
  },
};

export function StatusBadge({
  status,
  className,
}: {
  status: MessageStatus;
  className?: string;
}) {
  const config = statusConfig[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full",
        "px-3 py-1 text-xs font-medium",
        config.style,
        className
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full bg-current",
          (status === "sending" || status === "retrying") &&
            "motion-safe:animate-pulse"
        )}
        aria-hidden="true"
      />

      {config.label}
    </span>
  );
}