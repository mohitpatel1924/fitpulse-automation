"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  UserPlus,
  ShieldCheck,
  Workflow,
  Mail,
  MessageCircle,
  ChartNoAxesCombined,
  ArrowDown,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";

const steps = [
  {
    number: "01",
    title: "Member Registration",
    description:
      "A new member joins your gym or yoga studio.",
    icon: UserPlus,
  },
  {
    number: "02",
    title: "Consent Validation",
    description:
      "Check the member's communication preferences.",
    icon: ShieldCheck,
  },
  {
    number: "03",
    title: "Automation Engine",
    description:
      "Select the appropriate template and schedule delivery.",
    icon: Workflow,
  },
  {
    number: "04",
    title: "Message Delivery",
    description:
      "Send messages through the selected communication channel.",
    icon: Mail,
  },
  {
    number: "05",
    title: "Delivery Tracking",
    description:
      "Monitor delivery status, failures and retry attempts.",
    icon: ChartNoAxesCombined,
  },
];

export function WorkflowSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="section-spacing relative overflow-hidden border-y border-border bg-card/20">
      <div
        aria-hidden="true"
        className="ambient-glow pointer-events-none absolute -left-40 top-20 size-600px"
      />

      <div className="site-container relative">
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            How It Works
          </p>

          <h2 className="font-heading text-4xl font-bold tracking-tight md:text-5xl">
            From registration to
            <span className="gradient-text block">
              meaningful communication.
            </span>
          </h2>

          <p className="mt-5 text-muted-foreground">
            A connected workflow designed to simplify every
            stage of customer communication.
          </p>
        </div>

        <div className="mx-auto max-w-3xl">
          {steps.map((step, index) => (
            <div key={step.number}>
              <motion.div
                initial={false}
                whileHover={
                  reduceMotion ? undefined : { scale: 1.015 }
                }
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 25,
                }}
              >
                <GlassCard className="transition-colors hover:border-primary/40">
                  <div className="flex items-start gap-4 sm:items-center sm:gap-6">
                    <div className="brand-gradient flex size-12 shrink-0 items-center justify-center rounded-xl sm:size-14">
                      <step.icon className="size-6" />
                    </div>

                    <div className="flex-1">
                      <p className="font-stat mb-1 text-xs text-primary">
                        STEP {step.number}
                      </p>

                      <h3 className="font-heading text-lg font-semibold sm:text-xl">
                        {step.title}
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {step.description}
                      </p>

                      {step.number === "04" && (
                        <div className="mt-4 flex flex-wrap gap-3">
                          <span className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs">
                            <Mail className="size-4 text-primary" />
                            Email
                          </span>

                          <span className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs">
                            <MessageCircle className="size-4 text-primary" />
                            WhatsApp
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </GlassCard>
              </motion.div>

              {index < steps.length - 1 && (
                <div
                  aria-hidden="true"
                  className="flex h-12 flex-col items-center justify-center"
                >
                  <div className="h-5 w-px bg-primary/40" />

                  <ArrowDown className="size-4 text-primary" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}