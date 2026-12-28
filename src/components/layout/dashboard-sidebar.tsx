"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  dashboardNavigation,
  dashboardConfig,
} from "@/config/dashboard";
import { cn } from "@/lib/utils";

type DashboardSidebarProps = {
  collapsed: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
  mobile?: boolean;
};

export function DashboardSidebar({
  collapsed,
  onToggle,
  onNavigate,
  mobile = false,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  const compact = mobile ? false : collapsed;

  return (
    <motion.aside
      initial={false}
      animate={{
        width: mobile
          ? "100%"
          : compact
            ? dashboardConfig.sidebar.collapsedWidth
            : dashboardConfig.sidebar.expandedWidth,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.25,
        ease: "easeInOut",
      }}
      className="flex h-full shrink-0 flex-col overflow-hidden border-r border-border bg-sidebar text-sidebar-foreground"
    >
      <div
        className={cn(
          "flex h-20 shrink-0 items-center border-b border-border",
          compact
            ? "justify-center px-3"
            : "justify-between px-5"
        )}
      >
        <Link
          href="/dashboard"
          onClick={onNavigate}
          aria-label="FitPulse dashboard"
          className="flex items-center gap-3"
        >
          <div className="brand-gradient flex size-10 shrink-0 items-center justify-center rounded-xl">
            <Activity className="size-6 text-white" />
          </div>

          {!compact && (
            <div className="whitespace-nowrap">
              <p className="font-heading text-xl font-bold">
                Fit<span className="text-primary">Pulse</span>
              </p>

              <p className="text-[10px] text-muted-foreground">
                ADMIN WORKSPACE
              </p>
            </div>
          )}
        </Link>

        {!compact && !mobile && (
          <button
            type="button"
            onClick={onToggle}
            aria-label="Collapse sidebar"
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <ChevronLeft className="size-5" />
          </button>
        )}
      </div>

      <nav
        aria-label="Dashboard navigation"
        className="flex-1 space-y-7 overflow-y-auto overflow-x-hidden px-3 py-6"
      >
        {compact && (
          <button
            type="button"
            onClick={onToggle}
            aria-label="Expand sidebar"
            className="flex h-10 w-full items-center justify-center rounded-xl border border-border text-muted-foreground hover:text-primary"
          >
            <ChevronRight className="size-5" />
          </button>
        )}

        {dashboardNavigation.map((group) => (
          <div key={group.title}>
            {!compact && (
              <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                {group.title}
              </p>
            )}

            <div className="space-y-1">
              {group.items.map((item) => {
                const active =
                  item.href === "/dashboard"
                    ? pathname === item.href
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    title={compact ? item.title : undefined}
                    aria-label={item.title}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex h-11 items-center overflow-hidden rounded-xl text-sm font-medium transition-colors",
                      compact
                        ? "justify-center"
                        : "gap-3 px-3",
                      active
                        ? "text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={
                          reduceMotion
                            ? undefined
                            : mobile
                              ? "mobile-sidebar-active"
                              : "desktop-sidebar-active"
                        }
                        className="absolute inset-0 rounded-xl border border-primary/15 bg-primary/10"
                        transition={{
                          type: "spring",
                          stiffness: 350,
                          damping: 30,
                        }}
                      />
                    )}

                    <item.icon className="relative z-10 size-5 shrink-0" />

                    {!compact && (
                      <span className="relative z-10 whitespace-nowrap">
                        {item.title}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-border p-3">
        <div
          className={cn(
            "rounded-xl border border-primary/15 bg-primary/5 p-3",
            compact && "flex justify-center"
          )}
        >
          <div className="flex items-center gap-2">
            <span className="relative flex size-2.5 shrink-0">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-50 motion-reduce:animate-none" />

              <span className="relative inline-flex size-2.5 rounded-full bg-primary" />
            </span>

            {!compact && (
              <span className="whitespace-nowrap text-xs font-semibold text-primary">
                Sandbox Environment
              </span>
            )}
          </div>

          {!compact && (
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              Development and integration testing.
            </p>
          )}
        </div>

        <Link
          href="/"
          aria-label="Visit public website"
          onClick={onNavigate}
          className={cn(
            "mt-3 flex items-center rounded-lg py-2.5 text-xs text-muted-foreground hover:text-primary",
            compact
              ? "justify-center"
              : "justify-between px-3"
          )}
        >
          {!compact && <span>Visit Website</span>}

          <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </motion.aside>
  );
}