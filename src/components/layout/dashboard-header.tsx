"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Search,
  Menu,
  ChevronRight,
  ChevronDown,
  FlaskConical,
  UserRound,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { dashboardLinks } from "@/config/dashboard";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { useSession } from "next-auth/react";
type DashboardHeaderProps = {
  onMenuClick: () => void;
  onSearchClick: () => void;
  onProfileClick: () => void;
  onNotificationsClick: () => void;
};

export function DashboardHeader({
  onMenuClick,
  onSearchClick,
  onProfileClick,
  onNotificationsClick,
}: DashboardHeaderProps) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const { data: session } = useSession();

const adminName = session?.user?.name ?? "{adminName}";

  const currentPage = dashboardLinks
    .filter(
      (item) =>
        pathname === item.href ||
        pathname.startsWith(`${item.href}/`)
    )
    .sort((a, b) => b.href.length - a.href.length)[0];

  const pageTitle = currentPage?.title ?? "Overview";

  return (
    <header className="sticky top-0 z-30 flex h-20 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-xl lg:px-8">
      <div className="flex min-w-0 items-center gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card lg:hidden"
        >
          <Menu className="size-5" />
        </button>

        <div className="min-w-0">
          <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
            <Link
              href="/dashboard"
              className="transition-colors hover:text-primary"
            >
              Workspace
            </Link>

            <ChevronRight className="size-3" />

            <span>{pageTitle}</span>
          </div>

          <h1 className="truncate font-heading text-xl font-semibold tracking-tight sm:mt-1">
            {pageTitle}
          </h1>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <motion.button
          type="button"
          onClick={onSearchClick}
          whileTap={reduceMotion ? undefined : { scale: 0.97 }}
          aria-label="Open global search"
          className="flex h-10 items-center gap-3 rounded-xl border border-border bg-card px-3 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground xl:w-64"
        >
          <Search className="size-4 shrink-0" />

          <span className="hidden flex-1 text-left xl:block">
            Search anything...
          </span>

          <kbd className="hidden rounded-md border border-border bg-muted px-2 py-1 font-mono text-[10px] xl:block">
            ⌘ K
          </kbd>
        </motion.button>

        <div className="hidden items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-2 text-xs font-medium text-primary 2xl:flex">
          <FlaskConical className="size-3.5" />
          Sandbox
        </div>

        <ThemeToggle />

        <motion.button
          type="button"
          onClick={onNotificationsClick}
          whileHover={reduceMotion ? undefined : { scale: 1.05 }}
          whileTap={reduceMotion ? undefined : { scale: 0.95 }}
          aria-label="View notifications"
          className="flex size-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:text-primary"
        >
          <Bell className="size-5" />
        </motion.button>

        <div className="mx-1 hidden h-8 w-px bg-border sm:block" />

        <button
          type="button"
          onClick={onProfileClick}
          aria-label="Open administrator profile"
          className="flex items-center gap-3 rounded-xl p-1.5 transition-colors hover:bg-muted"
        >
          <div className="brand-gradient flex size-9 shrink-0 items-center justify-center rounded-xl">
            <UserRound className="size-5 text-white" />
          </div>

          <div className="hidden text-left xl:block">
          <p className="text-sm font-semibold">
              {adminName}
          </p>

            <p className="text-[11px] text-muted-foreground">
              Admin Workspace
            </p>
          </div>

          <ChevronDown className="hidden size-4 text-muted-foreground xl:block" />
        </button>
      </div>
    </header>
  );
}