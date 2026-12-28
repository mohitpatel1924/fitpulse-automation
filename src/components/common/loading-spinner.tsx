import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type LoadingSpinnerProps = {
  label?: string;
  className?: string;
};

export function LoadingSpinner({
  label = "Loading...",
  className,
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      className={cn(
        "flex items-center justify-center gap-3",
        "text-muted-foreground",
        className
      )}
    >
      <LoaderCircle
        className="size-5 text-primary motion-safe:animate-spin"
        aria-hidden="true"
      />

      <span className="text-sm">{label}</span>
    </div>
  );
}