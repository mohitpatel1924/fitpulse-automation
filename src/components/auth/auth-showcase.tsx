"use client";

import {
  Activity,
  Mail,
  MessageCircle,
  Workflow,
  ShieldCheck,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Logo } from "@/components/brand/logo";

const features = [
  {
    title: "Intelligent Email Automation",
    description: "Personalized communication at the right time.",
    icon: Mail,
  },
  {
    title: "WhatsApp Communication",
    description: "Connect with your fitness community.",
    icon: MessageCircle,
  },
  {
    title: "Automated Workflows",
    description: "Simplify repetitive communication tasks.",
    icon: Workflow,
  },
];

export function AuthShowcase() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative hidden min-h-screen flex-col overflow-hidden bg-[#0A0C0B] p-10 text-white lg:flex xl:p-14">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(34,139,34,0.22),transparent_65%)]" />

      <div className="pointer-events-none absolute -bottom-24 -right-24 size-96 rounded-full border border-green-500/10" />

      <Activity
        strokeWidth={0.5}
        className="pointer-events-none absolute -right-24 top-24 size-500px text-green-500/5"
      />

      <div className="relative z-10">
        <Logo />
      </div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.5 }}
        className="relative z-10 my-auto py-16"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-green-500/20 bg-green-500/10 px-4 py-2 text-xs font-medium text-green-400">
          <Activity className="size-4" />
          Fitness Communication Platform
        </div>

        <h1 className="mt-8 font-heading text-5xl font-bold leading-tight tracking-tight xl:text-6xl">
          Stronger bodies.
          <br />
          <span className="text-green-400">
            Smarter connections.
          </span>
        </h1>

        <p className="mt-6 max-w-lg text-base leading-relaxed text-gray-400">
          Transform the way fitness businesses communicate
          with their members through intelligent email and
          WhatsApp automation.
        </p>

        <div className="mt-10 space-y-4">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={
                reduceMotion ? false : { opacity: 0, x: -15 }
              }
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.3,
                delay: reduceMotion ? 0 : index * 0.12,
              }}
              className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
            >
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-green-500/10 text-green-400">
                <feature.icon className="size-5" />
              </div>

              <div>
                <h2 className="text-sm font-semibold">
                  {feature.title}
                </h2>

                <p className="mt-1 text-xs leading-relaxed text-gray-400">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <div className="relative z-10 flex items-center gap-2 text-xs text-gray-400">
        <ShieldCheck className="size-4 text-green-400" />
        FitPulse Administrator Workspace
      </div>
    </section>
  );
}