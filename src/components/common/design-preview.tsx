"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CalendarClock,
  Mail,
  MessageCircle,
  Trash2,
} from "lucide-react";
import {
  MorphingButton,
  type MorphingButtonState,
} from "@/components/ui/morphing-button";
import { Magnetic } from "@/components/animations/magnetic";
import { GlassCard } from "@/components/ui/glass-card";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { StatusBadge } from "@/components/common/status-badge";

export function DesignPreview() {
  const [state, setState] =
    useState<MorphingButtonState>("idle");

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    return () => {
      timers.current.forEach(clearTimeout);
    };
  }, []);

  function simulateSend() {
    if (state !== "idle") return;

    setState("loading");

    timers.current = [
      setTimeout(() => {
        setState("success");
      }, 1800),

      setTimeout(() => {
        setState("idle");
        timers.current = [];
      }, 3500),
    ];
  }

  return (
    <main className="background-gradient min-h-screen">
      <div className="site-container py-12">
        <header className="mb-16 flex items-center justify-between">
          <div className="font-heading text-3xl font-bold">
            Fit<span className="text-primary">Pulse</span>
          </div>

          <ThemeToggle />
        </header>

        <section className="mb-16 max-w-3xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-primary">
            Communication Automation
          </p>

          <h1 className="font-heading text-5xl font-bold tracking-tight md:text-7xl">
            Smarter Communication.
            <span className="gradient-text block">
              Stronger Connections.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Automate email and WhatsApp communication for
            gyms, fitness centres and yoga studios.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Magnetic>
              <MorphingButton
                icon={<ArrowRight className="size-4" />}
              >
                Get Started
              </MorphingButton>
            </Magnetic>

            <MorphingButton variant="secondary">
              Explore Features
            </MorphingButton>
          </div>
        </section>

        <section className="grid gap-5 md:grid-cols-3">
          <GlassCard glow>
            <Mail className="mb-5 size-8 text-primary" />

            <h2 className="font-heading text-xl font-semibold">
              Email Automation
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              Welcome emails, membership reminders and updates.
            </p>

            <div className="mt-6">
              <StatusBadge status="delivered" />
            </div>
          </GlassCard>

          <GlassCard>
            <MessageCircle className="mb-5 size-8 text-primary" />

            <h2 className="font-heading text-xl font-semibold">
              WhatsApp Automation
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              Automated customer communication in sandbox mode.
            </p>

            <div className="mt-6">
              <StatusBadge status="scheduled" />
            </div>
          </GlassCard>

          <GlassCard>
            <CalendarClock className="mb-5 size-8 text-primary" />

            <h2 className="font-heading text-xl font-semibold">
              Scheduled Messages
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              Deliver the right message at the right time.
            </p>

            <div className="mt-6">
              <StatusBadge status="queued" />
            </div>
          </GlassCard>
        </section>

        <section className="mt-12">
          <GlassCard>
            <h2 className="font-heading mb-6 text-2xl font-bold">
              Morphing Button Preview
            </h2>

            <div className="flex flex-wrap items-center gap-4">
              <MorphingButton
                state={state}
                onClick={simulateSend}
                icon={<Mail className="size-4" />}
              >
                Send Demo Message
              </MorphingButton>

              <MorphingButton
                variant="secondary"
                icon={<CalendarClock className="size-4" />}
              >
                Schedule
              </MorphingButton>

              <MorphingButton
                variant="destructive"
                icon={<Trash2 className="size-4" />}
              >
                Delete
              </MorphingButton>
            </div>

            <p role="status" className="mt-5 text-sm text-muted-foreground">
              {state === "loading"
                ? "Simulating message delivery..."
                : state === "success"
                  ? "Demo animation completed successfully."
                  : "Preview only. No real messages are sent."}
            </p>
          </GlassCard>
        </section>
      </div>
    </main>
  );
}