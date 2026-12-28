import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthShowcase } from "@/components/auth/auth-showcase";
import { LoginForm } from "@/components/auth/login-form";
import { DashboardLoading } from "@/components/dashboard/dashboard-loading";
import { getCurrentAdmin } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Administrator Login",
  description: "Sign in to the FitPulse administrator workspace.",
  robots: {
    index: false,
    follow: false,
  },
};

async function LoginContent() {
  const admin = await getCurrentAdmin();

  if (admin) {
    redirect("/dashboard");
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <AuthShowcase />
      <LoginForm />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <LoginContent />
    </Suspense>
  );
}