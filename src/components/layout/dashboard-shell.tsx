"use client";
import Link from "next/link";

import { useState, type ReactNode } from "react";
import { Bell } from "lucide-react";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { CommandPalette } from "@/components/dashboard/command-palette";
import { useSidebar } from "@/hooks/use-sidebar";
import { AdminProfile } from "@/components/auth/admin-profile";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

type DashboardShellProps = {
  children: ReactNode;
};

export function DashboardShell({
  children,
}: DashboardShellProps) {
  const { collapsed, toggleSidebar } = useSidebar();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] =
    useState(false);

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      <div className="hidden h-full shrink-0 lg:block">
        <DashboardSidebar
          collapsed={collapsed}
          onToggle={toggleSidebar}
        />
      </div>

      <Sheet
        open={mobileOpen}
        onOpenChange={setMobileOpen}
      >
        <SheetContent
          side="left"
          className="w-290px max-w-[90vw] gap-0 p-0"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Dashboard navigation</SheetTitle>
            <SheetDescription>
              Navigate the FitPulse workspace.
            </SheetDescription>
          </SheetHeader>

          <DashboardSidebar
            collapsed={false}
            mobile
            onToggle={() => setMobileOpen(false)}
            onNavigate={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <DashboardHeader
          onMenuClick={() => setMobileOpen(true)}
          onSearchClick={() => setSearchOpen(true)}
          onProfileClick={() => setProfileOpen(true)}
          onNotificationsClick={() =>
            setNotificationsOpen(true)
          }
        />

        <main
          id="dashboard-content"
          className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden"
        >
          <div className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>

      <CommandPalette
        open={searchOpen}
        onOpenChange={setSearchOpen}
      />

      <Dialog
        open={notificationsOpen}
        onOpenChange={setNotificationsOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Notifications</DialogTitle>
            <DialogDescription>
              Your latest workspace updates.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Bell className="size-6" />
            </div>

            <p className="font-medium">
              Delivery alerts
            </p>

            <p className="text-sm text-muted-foreground">
              <Link onClick={()=>setNotificationsOpen(false)} className="text-primary" href="/dashboard/failed">Review failed messages and pending retries</Link>
            </p>
          </div>
        </DialogContent>
      </Dialog>
<Dialog open={profileOpen} onOpenChange={setProfileOpen}>
  <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
    <DialogHeader>
      <DialogTitle className="font-heading text-xl">
        Administrator Profile
      </DialogTitle>

      <DialogDescription>
        Manage your authenticated workspace session.
      </DialogDescription>
    </DialogHeader>

    <AdminProfile />
  </DialogContent>
</Dialog>
    </div>
  );
}