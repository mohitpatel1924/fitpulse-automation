"use client";

import { useSession } from "next-auth/react";
import {
  UserRound,
  Mail,
  ShieldCheck,
  Clock3,
  FlaskConical,
} from "lucide-react";
import { LogoutButton } from "@/components/auth/logout-button";

export function AdminProfile() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div
        role="status"
        className="py-8 text-center text-sm text-muted-foreground"
      >
        Loading profile...
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div role="alert" className="py-8 text-center text-sm">
        No active administrator session.
      </div>
    );
  }

  const { user } = session;

  const details = [
    {
      label: "Email Address",
      value: user.email ?? "Unavailable",
      icon: Mail,
    },
    {
      label: "Account Role",
      value: "Administrator",
      icon: ShieldCheck,
    },
    {
      label: "Session Expiration",
      value: new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
      }).format(new Date(session.expires)),
      icon: Clock3,
    },
    {
      label: "Environment",
      value: "Sandbox",
      icon: FlaskConical,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-5">
        <div className="brand-gradient brand-shadow flex size-16 shrink-0 items-center justify-center rounded-2xl text-white">
          <UserRound className="size-7" />
        </div>

        <div className="min-w-0">
          <h3 className="truncate font-heading text-xl font-bold">
            {user.name ?? "Administrator"}
          </h3>

          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
            <ShieldCheck className="size-3.5" />
            Authenticated Administrator
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {details.map((detail) => (
          <div
            key={detail.label}
            className="flex items-center gap-3 rounded-xl border border-border bg-background/40 p-4"
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <detail.icon className="size-5" />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">
                {detail.label}
              </p>

              <p className="mt-1 break-all text-sm font-medium">
                {detail.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-primary/15 bg-primary/5 p-4">
        <p className="text-xs leading-relaxed text-muted-foreground">
          Your administrator session is managed through
          Auth.js. Sign out when you finish using the workspace,
          especially on shared devices.
        </p>
      </div>

      <LogoutButton />
    </div>
  );
}