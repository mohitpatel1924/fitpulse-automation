import Link from "next/link";
import {
  ArrowRight,
  Activity,
  ArrowUpRight,
} from "lucide-react";
import { Magnetic } from "@/components/animations/magnetic";

export function CTASection() {
  return (
    <section className="section-spacing">
      <div className="site-container">
        <div className="relative isolate overflow-hidden rounded-3xl border border-primary/20 bg-[#0a1710] px-6 py-20 text-center text-white sm:px-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(34,139,34,0.35),transparent_70%)]"
          />

          <div
            aria-hidden="true"
            className="grid-background pointer-events-none absolute inset-0 -z-10 opacity-10"
          />

          <div className="mx-auto mb-7 flex size-16 items-center justify-center rounded-2xl border border-green-400/20 bg-green-400/10">
            <Activity className="size-9 text-green-400" />
          </div>

          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-green-400">
            Your Next Move
          </p>

          <h2 className="font-heading mx-auto max-w-4xl text-4xl font-bold tracking-tight md:text-6xl">
            Focus on fitness.
            <span className="block text-green-400">
              Simplify communication.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-gray-300 md:text-lg">
            Bring email, WhatsApp, scheduled reminders and
            customer communication together in one connected
            platform.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Magnetic>
              <Link
                href="/contact"
                className="inline-flex items-center gap-3 rounded-xl bg-green-400 px-7 py-4 text-sm font-bold text-black transition-all hover:rounded-full hover:bg-green-300"
              >
                Get Started
                <ArrowRight className="size-4" />
              </Link>
            </Magnetic>

            <Link
              href="/integrations"
              className="inline-flex items-center gap-3 rounded-xl border border-white/20 px-7 py-4 text-sm font-semibold transition-colors hover:bg-white/10"
            >
              View Integrations
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}