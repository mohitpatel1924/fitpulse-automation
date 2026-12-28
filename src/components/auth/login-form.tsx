"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  FlaskConical,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { MorphingButton } from "@/components/ui/morphing-button";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/common/theme-toggle";
import {
  loginSchema,
  type LoginFormValues,
} from "@/validations/auth";

export function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const reduceMotion = useReducedMotion();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginFormValues) {
  setError("");

  try {
    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
      redirectTo: "/dashboard",
    });

    if (!result || result.error || !result.ok) {
      setError("Invalid email or password.");
      return;
    }

    router.replace("/dashboard");
    router.refresh();
  } catch {
    setError(
      "Unable to sign in. Please try again."
    );
  }
}
  return (
    <div className="relative flex min-h-screen flex-col bg-background px-6 py-8 sm:px-10">
      <header className="flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          Back to website
        </Link>

        <ThemeToggle />
      </header>

      <div className="flex flex-1 items-center justify-center py-12">
        <motion.div
          initial={
            reduceMotion ? false : { opacity: 0, y: 20 }
          }
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.4 }}
          className="w-full max-w-md"
        >
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>

          <div className="mb-6 flex size-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
            <ShieldCheck className="size-7" />
          </div>

          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Welcome back.
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Sign in to manage your FitPulse communication
            workspace.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs text-primary">
            <FlaskConical className="size-3.5" />
            Sandbox Environment
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mt-8 space-y-5"
          >
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium"
              >
                Email address
              </label>

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  placeholder="admin@example.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? "email-error" : undefined
                  }
                  {...register("email")}
                  className="h-12 w-full rounded-xl border border-border bg-card pl-11 pr-4 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              {errors.email && (
                <p
                  id="email-error"
                  className="mt-2 text-xs text-destructive"
                >
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password
                      ? "password-error"
                      : undefined
                  }
                  {...register("password")}
                  className="h-12 w-full rounded-xl border border-border bg-card pl-11 pr-12 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
                />

                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  onClick={() =>
                    setShowPassword((current) => !current)
                  }
                  className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>

              {errors.password && (
                <p
                  id="password-error"
                  className="mt-2 text-xs text-destructive"
                >
                  {errors.password.message}
                </p>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
              >
                {error}
              </div>
            )}

            <MorphingButton
              type="submit"
              state={isSubmitting ? "loading" : "idle"}
              loadingText="Signing in..."
              disabled={isSubmitting}
              className="w-full"
              icon={<ArrowRight className="size-4" />}
            >
              Sign In
            </MorphingButton>
          </form>

          <div className="mt-8 rounded-xl border border-border bg-muted/30 p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />

              <p className="text-xs leading-relaxed text-muted-foreground">
                This workspace is intended for authorized
                FitPulse administrators. Public registration
                is not available.
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      <footer className="text-center text-xs text-muted-foreground">
        © 2026 FitPulse. All rights reserved.
      </footer>
    </div>
  );
}