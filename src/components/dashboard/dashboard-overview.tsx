"use client";

import {
  Activity,
  Users,
  Send,
  CircleCheck,
  CalendarClock,
  FlaskConical,
  Mail,
  MessageCircle,
  ArrowUpRight,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { StatCard } from "@/components/dashboard/stat-card";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { IntegrationStatus } from "@/components/dashboard/integration-status";
import { DashboardAnalytics } from "@/components/dashboard/dashboard-analytics";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { UpcomingMessages } from "@/components/dashboard/upcoming-messages";
const statistics = [
  {
    title: "Total Members",
    value: "1,284",
    description: "vs. previous month",
    trend: "12.5%",
    icon: Users,
  },
  {
    title: "Messages Sent",
    value: "2,480",
    description: "vs. previous month",
    trend: "18.2%",
    icon: Send,
  },
  {
    title: "Delivery Rate",
    value: "98.6%",
    description: "vs. previous month",
    trend: "2.4%",
    icon: CircleCheck,
  },
  {
    title: "Scheduled Messages",
    value: "156",
    description: "Upcoming communications",
    icon: CalendarClock,
  },
];

const channels = [
  {
    name: "Email",
    icon: Mail,
    sent: "1,620",
    rate: 65,
  },
  {
    name: "WhatsApp",
    icon: MessageCircle,
    sent: "860",
    rate: 35,
  },
];

export function DashboardOverview() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="space-y-6">
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-green-900/40 bg-[#0d1911] p-6 text-white sm:p-8 lg:p-10"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(34,139,34,0.25),transparent_65%)]" />

        <Activity
          strokeWidth={0.7}
          className="pointer-events-none absolute -right-10 top-0 size-72 text-green-500/10"
        />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1.5 text-xs font-medium text-green-400">
            <FlaskConical className="size-3.5" />
            Sandbox Workspace
          </div>

          <h2 className="mt-5 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Welcome back,
            <span className="text-green-400">
              {" "}Administrator.
            </span>
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-relaxed text-gray-400 sm:text-base">
            Monitor your fitness community, automate
            communication and build stronger connections
            from one intelligent workspace.
          </p>

          <div className="mt-6 flex items-center gap-2 text-xs text-green-400">
            <Activity className="size-4" />
            Smarter Communication. Stronger Connections.
          </div>
        </div>
      </motion.section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-semibold">
            Performance Overview
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Communication and member activity
          </p>
        </div>

        <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-600 dark:text-amber-400">
          Illustrative demo data
        </span>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((stat, index) => (
          <StatCard
            key={stat.title}
            {...stat}
            index={index}
          />
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <QuickActions />
        </div>

        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-semibold">
              Channel Distribution
            </h2>

            <ArrowUpRight className="size-5 text-primary" />
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            Sample message volume by channel
          </p>

          <div className="mt-6 space-y-6">
            {channels.map((channel) => (
              <div key={channel.name}>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <channel.icon className="size-4 text-primary" />

                    <span className="text-sm font-medium">
                      {channel.name}
                    </span>
                  </div>

                  <span className="font-mono text-sm font-semibold">
                    {channel.sent}
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label={`${channel.name} message share`}
                  aria-valuenow={channel.rate}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-2 overflow-hidden rounded-full bg-muted"
                >
                  <motion.div
                    initial={{
                      width: reduceMotion
                        ? `${channel.rate}%`
                        : 0,
                    }}
                    animate={{
                      width: `${channel.rate}%`,
                    }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.8,
                    }}
                    className="brand-gradient h-full rounded-full"
                  />
                </div>

                <p className="mt-2 text-right text-xs text-muted-foreground">
                  {channel.rate}% of messages
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

     <DashboardAnalytics />

<div className="grid gap-6 2xl:grid-cols-3">
  <div className="min-w-0 2xl:col-span-2">
    <RecentActivity />
  </div>

  <div className="min-w-0">
    <UpcomingMessages />
  </div>
</div>

<IntegrationStatus />
    </div>
  );
}