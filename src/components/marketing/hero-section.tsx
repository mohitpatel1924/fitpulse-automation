"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Mail,
  MessageCircle,
  Zap,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Magnetic } from "@/components/animations/magnetic";
import { StatusBadge } from "@/components/common/status-badge";

const messages = [
  {
    title: "Welcome email",
    description: "New gym membership",
    icon: Mail,
    status: "delivered",
  },
  {
    title: "Class reminder",
    description: "Morning yoga session",
    icon: MessageCircle,
    status: "scheduled",
  },
  {
    title: "Membership renewal",
    description: "Upcoming expiry reminder",
    icon: CalendarClock,
    status: "queued",
  },
] as const;

const stats = [
  {
    label: "Demo messages",
    value: "2,480",
    icon: Mail,
  },
  {
    label: "Demo delivery rate",
    value: "98.6%",
    icon: CheckCircle2,
  },
  {
    label: "Demo workflows",
    value: "12",
    icon: Zap,
  },
];

export function HeroSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="grid-background pointer-events-none absolute inset-0 -z-10 opacity-20"
      />

      <div
        aria-hidden="true"
        className="ambient-glow pointer-events-none absolute -right-40 top-0 -z-10 size-700px"
      />

      <div className="site-container grid min-h-720px items-center gap-16 py-24 lg:grid-cols-2">
        <motion.div
          initial={
            reduceMotion ? false : { opacity: 0, y: 24 }
          }
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.6 }}
        >
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary">
            <Activity className="size-4" />
            Built for Fitness Businesses
          </div>

          <h1 className="font-heading text-5xl leading-[1.05] font-bold tracking-tight sm:text-6xl xl:text-7xl">
            Stronger bodies.
            <span className="gradient-text block">
              Smarter connections.
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Automate welcome messages, membership reminders
            and customer updates through email and WhatsApp.
            Keep your members engaged while you focus on
            growing your fitness business.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Magnetic>
              <Link
                href="/contact"
                className="brand-gradient brand-shadow inline-flex items-center gap-3 rounded-xl px-7 py-4 text-sm font-semibold transition-all hover:rounded-full"
              >
                Get Started
                <ArrowRight className="size-4" />
              </Link>
            </Magnetic>

            <Link
              href="/features"
              className="inline-flex items-center gap-3 rounded-xl border border-border bg-card px-7 py-4 text-sm font-semibold transition-colors hover:bg-secondary"
            >
              Explore Features
              <ArrowUpRight className="size-4" />
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-primary" />
              Scheduled delivery
            </span>

            <span className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-primary" />
              Consent management
            </span>

            <span className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-primary" />
              Sandbox integrations
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={
            reduceMotion
              ? false
              : { opacity: 0, scale: 0.96, y: 20 }
          }
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.7,
            delay: reduceMotion ? 0 : 0.15,
          }}
        >
          <GlassCard glow className="p-5 sm:p-7">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-muted-foreground">
                  FitPulse Overview
                </p>

                <h2 className="font-heading mt-1 text-xl font-bold">
                  Communication Centre
                </h2>
              </div>

              <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
                Demo Preview
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-border bg-background/50 p-4"
                >
                  <stat.icon className="mb-3 size-5 text-primary" />

                  <p className="font-stat text-xl font-bold">
                    {stat.value}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-7">
              <h3 className="mb-4 text-sm font-semibold">
                Recent Communication
              </h3>

              <div className="space-y-3">
                {messages.map((message) => (
                  <div
                    key={message.title}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background/40 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <message.icon className="size-5" />
                      </div>

                      <div>
                        <p className="text-sm font-semibold">
                          {message.title}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {message.description}
                        </p>
                      </div>
                    </div>

                    <StatusBadge status={message.status} />
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2 rounded-xl bg-primary/5 p-3 text-xs text-muted-foreground">
              <Activity className="size-4 text-primary" />
              Illustrative data for interface demonstration.
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </section>
  );
}