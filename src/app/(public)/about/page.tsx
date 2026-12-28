import type { Metadata } from "next";
import {
  Target,
  Heart,
  ShieldCheck,
  Zap,
  Users,
  Activity,
} from "lucide-react";
import { PageHeader } from "@/components/marketing/page-header";
import { GlassCard } from "@/components/ui/glass-card";
import { CTASection } from "@/components/marketing/cta-section";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about FitPulse and its mission to simplify customer communication for gyms and yoga studios.",
  alternates: {
    canonical: "/about",
  },
};

const values = [
  {
    title: "Customer First",
    description:
      "Create meaningful communication experiences for fitness members.",
    icon: Heart,
  },
  {
    title: "Privacy and Trust",
    description:
      "Respect customer consent and communication preferences.",
    icon: ShieldCheck,
  },
  {
    title: "Smart Automation",
    description:
      "Reduce repetitive communication tasks through scheduled workflows.",
    icon: Zap,
  },
  {
    title: "Stronger Connections",
    description:
      "Help fitness businesses maintain consistent member engagement.",
    icon: Users,
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About FitPulse"
        title="Built for fitness."
        highlight="Designed for connection."
        description="FitPulse brings customer communication and automation together to simplify the everyday operations of gyms and yoga studios."
      />

      <section className="section-spacing">
        <div className="site-container grid items-center gap-12 lg:grid-cols-2">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-primary">
              <Target className="size-5" />
              Our Mission
            </div>

            <h2 className="font-heading text-4xl font-bold tracking-tight md:text-5xl">
              Less manual work.
              <span className="gradient-text block">
                More meaningful engagement.
              </span>
            </h2>

            <p className="mt-6 leading-relaxed text-muted-foreground">
              Fitness businesses manage hundreds of
              customer interactions, from welcoming new
              members to sending renewal reminders and
              class updates.
            </p>

            <p className="mt-4 leading-relaxed text-muted-foreground">
              FitPulse is designed to bring these
              communication activities into one platform,
              allowing businesses to focus on delivering
              better fitness experiences.
            </p>
          </div>

          <GlassCard glow className="p-10">
            <Activity className="mb-8 size-16 text-primary" />

            <h3 className="font-heading text-3xl font-bold">
              Smarter Communication.
              Stronger Connections.
            </h3>

            <p className="mt-5 leading-relaxed text-muted-foreground">
              A fitness-focused communication automation
              project built with modern full-stack
              technologies and sandbox integrations.
            </p>

            <div className="mt-8 rounded-xl border border-primary/20 bg-primary/5 p-4">
              <p className="text-sm font-medium text-primary">
                Full-Stack Web Development Project
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                Designed around secure integrations,
                scheduling and responsible communication.
              </p>
            </div>
          </GlassCard>
        </div>
      </section>

      <section className="section-spacing border-y border-border bg-card/20">
        <div className="site-container">
          <h2 className="font-heading mb-12 text-center text-4xl font-bold">
            What drives us.
          </h2>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {values.map((value) => (
              <GlassCard key={value.title}>
                <value.icon className="mb-5 size-8 text-primary" />

                <h3 className="font-heading text-xl font-semibold">
                  {value.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {value.description}
                </p>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      <CTASection />
    </>
  );
}