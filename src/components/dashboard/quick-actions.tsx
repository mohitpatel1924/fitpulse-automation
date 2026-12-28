"use client";

import {
  Mail,
  MessageCircle,
  CalendarClock,
  FileText,
  ArrowUpRight,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";

const actions = [
  {
    title: "Send Email",
    description: "Create an email communication",
    icon: Mail,
  },
  {
    title: "Send WhatsApp",
    description: "Create a WhatsApp message",
    icon: MessageCircle,
  },
  {
    title: "Schedule Message",
    description: "Plan upcoming communications",
    icon: CalendarClock,
  },
  {
    title: "Create Template",
    description: "Build a reusable template",
    icon: FileText,
  },
];

export function QuickActions() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 className="font-heading text-lg font-semibold">
        Quick Actions
      </h2>

      <p className="mt-1 text-sm text-muted-foreground">
        Manage your communication workflows.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {actions.map((action) => (
          <motion.button
            key={action.title}
            type="button"
            whileHover={
              reduceMotion
                ? undefined
                : { scale: 1.02, borderRadius: 20 }
            }
            whileTap={
              reduceMotion ? undefined : { scale: 0.97 }
            }
            onClick={() =>
              toast.info(`${action.title} is coming soon`, {
                description:
                  "This feature will be enabled after its integration is completed.",
              })
            }
            className="group flex items-start gap-3 rounded-xl border border-border bg-background/50 p-4 text-left transition-colors hover:border-primary/40 hover:bg-primary/5"
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <action.icon className="size-5" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">
                {action.title}
              </p>

              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {action.description}
              </p>
            </div>

            <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
          </motion.button>
        ))}
      </div>
    </section>
  );
}