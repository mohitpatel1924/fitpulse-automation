"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";
import {
  Check,
  LoaderCircle,
  X,
} from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type MorphingButtonState =
  | "idle"
  | "loading"
  | "success"
  | "error";

type MorphingButtonProps = Omit<
  ComponentProps<typeof motion.button>,
  "children"
> & {
  children: ReactNode;
  state?: MorphingButtonState;
  variant?: "primary" | "secondary" | "destructive" | "ghost";
  icon?: ReactNode;
  loadingText?: string;
  successText?: string;
  errorText?: string;
};

const variants = {
  primary:
    "brand-gradient border-transparent brand-shadow",
  secondary:
    "bg-secondary text-secondary-foreground border-border",
  destructive:
    "crimson-gradient border-transparent",
  ghost:
    "bg-transparent text-foreground border-transparent hover:bg-accent",
};

export function MorphingButton({
  children,
  state = "idle",
  variant = "primary",
  icon,
  loadingText = "Processing",
  successText = "Completed",
  errorText = "Failed",
  className,
  disabled,
  type = "button",
  ...props
}: MorphingButtonProps) {
  const reduceMotion = useReducedMotion();
  const isLoading = state === "loading";
  const isSuccess = state === "success";
  const isError = state === "error";
  const isCompact = isLoading || isSuccess;

  const accessibleLabel = isLoading
    ? loadingText
    : isSuccess
      ? successText
      : isError
        ? errorText
        : typeof children === "string"
          ? children
          : undefined;

  return (
    <motion.button
      {...props}
      layout={!reduceMotion}
      type={type}
      disabled={disabled || isLoading || isSuccess}
      aria-busy={isLoading}
      aria-label={accessibleLabel}
      initial={false}
      animate={{
        borderRadius: isCompact ? 999 : 12,
      }}
      whileHover={
        reduceMotion || disabled || isCompact
          ? undefined
          : {
              scale: 1.03,
              borderRadius: 999,
            }
      }
      whileTap={
        reduceMotion || disabled || isCompact
          ? undefined
          : { scale: 0.96 }
      }
      transition={
        reduceMotion
          ? { duration: 0 }
          : {
              type: "spring",
              stiffness: 350,
              damping: 26,
            }
      }
      className={cn(
        "relative inline-flex h-12 shrink-0 items-center",
        "justify-center overflow-hidden border",
        "text-sm font-semibold whitespace-nowrap",
        "disabled:cursor-not-allowed",
        "focus-visible:outline-2 focus-visible:outline-offset-4",
        isCompact ? "w-12 px-0" : "gap-2 px-6",
        variants[variant],
        isSuccess && "bg-none bg-green-700 text-white",
        isError && "bg-none bg-rose-700 text-white",
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={state}
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 8, scale: 0.85 }
          }
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          exit={
            reduceMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -8, scale: 0.85 }
          }
          transition={{
            duration: reduceMotion ? 0 : 0.18,
          }}
          className="inline-flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <LoaderCircle
              className={cn(
                "size-5",
                !reduceMotion && "animate-spin"
              )}
              aria-hidden="true"
            />
          ) : isSuccess ? (
            <Check className="size-5" aria-hidden="true" />
          ) : isError ? (
            <>
              <X className="size-4" aria-hidden="true" />
              {errorText}
            </>
          ) : (
            <>
              {icon}
              {children}
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}