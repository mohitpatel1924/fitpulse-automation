import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DashboardLoading } from "@/components/dashboard/dashboard-loading";
import { AuthSessionProvider } from "@/components/auth/auth-session-provider";
import {
  getSession,
  requireAdmin,
} from "@/lib/auth/session";

export const metadata: Metadata = {
  title: {
    default: "Dashboard",
    template: "%s | FitPulse Dashboard",
  },
  description: "FitPulse administrator workspace.",
  robots: {
    index: false,
    follow: false,
  },
};

async function ProtectedDashboard({
  children,
}: {
  children: ReactNode;
}) {
  await requireAdmin();

  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <AuthSessionProvider session={session}>
      <DashboardShell>
        {children}
      </DashboardShell>
    </AuthSessionProvider>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ProtectedDashboard>
        {children}
      </ProtectedDashboard>
    </Suspense>
  );
}