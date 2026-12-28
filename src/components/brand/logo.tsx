import Link from "next/link";
import { Activity } from "lucide-react";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  compact?: boolean;
};

export function Logo({
  className,
  compact = false,
}: LogoProps) {
  return (
    <Link
      href="/"
      aria-label="FitPulse homepage"
      className={cn(
        "inline-flex items-center gap-3",
        className
      )}
    >
      <div className="brand-gradient brand-shadow flex size-10 items-center justify-center rounded-xl">
        <Activity
          className="size-6 text-white"
          strokeWidth={2.5}
          aria-hidden="true"
        />
      </div>

      {!compact && (
        <span className="font-heading text-2xl font-bold tracking-tight">
          Fit<span className="text-primary">Pulse</span>
        </span>
      )}
    </Link>
  );
}