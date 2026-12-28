"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  ArrowDownRight,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

type StatCardProps = {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  trend?: string;
  direction?: "up" | "down";
  accent?: "green" | "red" | "neutral";
  index?: number;
};

const accents = {
  green: "bg-primary/10 text-primary",
  red: "bg-rose-500/10 text-rose-500",
  neutral: "bg-muted text-muted-foreground",
};

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  direction = "up",
  accent = "green",
  index = 0,
}: StatCardProps) {
  const reduceMotion = useReducedMotion();

  const TrendIcon =
    direction === "up" ? ArrowUpRight : ArrowDownRight;

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.3,
        delay: reduceMotion ? 0 : index * 0.08,
      }}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/30"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">
          {title}
        </p>

        <div
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-xl",
            accents[accent]
          )}
        >
          <Icon className="size-5" />
        </div>
      </div>

      <p className="mt-5 font-heading text-3xl font-bold tracking-tight">
        {value}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {trend && (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium",
              direction === "up"
                ? "bg-primary/10 text-primary"
                : "bg-rose-500/10 text-rose-500"
            )}
          >
            <TrendIcon className="size-3.5" />
            {trend}
          </span>
        )}

        <span className="text-xs text-muted-foreground">
          {description}
        </span>
      </div>
    </motion.article>
  );
}