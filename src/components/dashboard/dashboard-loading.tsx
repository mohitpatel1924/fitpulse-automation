import { Activity, LoaderCircle } from "lucide-react";

export function DashboardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-dvh items-center justify-center bg-background p-6"
    >
      <div className="flex flex-col items-center text-center">
        <div className="brand-gradient brand-shadow flex size-16 items-center justify-center rounded-2xl text-white">
          <Activity className="size-8" />
        </div>

        <h2 className="mt-6 font-heading text-2xl font-bold">
          Fit<span className="text-primary">Pulse</span>
        </h2>

        <div className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
          <LoaderCircle className="size-4 text-primary motion-safe:animate-spin" />

          Verifying your session...
        </div>

        <p className="mt-2 text-xs text-muted-foreground">
          Preparing your administrator workspace
        </p>
      </div>
    </div>
  );
}