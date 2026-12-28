import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type GlassCardProps = ComponentProps<"div"> & {
  glow?: boolean;
};

export function GlassCard({
  children,
  className,
  glow = false,
  ...props
}: GlassCardProps) {
  return (
    <div
      {...props}
      className={cn(
        "glass-panel relative overflow-hidden",
        "rounded-2xl p-6",
        glow && "brand-shadow",
        className
      )}
    >
      {glow && (
        <div
          aria-hidden="true"
          className="ambient-glow pointer-events-none absolute -right-16 -top-16 size-48"
        />
      )}

      <div className="relative z-10">{children}</div>
    </div>
  );
}