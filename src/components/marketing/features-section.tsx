import {
  Mail,
  MessageCircle,
  CalendarClock,
  FileText,
  ShieldCheck,
  RefreshCw,
  ChartNoAxesCombined,
  Workflow,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";

const features = [
  {
    title: "Email Automation",
    description:
      "Create personalised welcome emails, renewal reminders and customer updates.",
    icon: Mail,
  },
  {
    title: "WhatsApp Messaging",
    description:
      "Communicate with opted-in members through the WhatsApp sandbox.",
    icon: MessageCircle,
  },
  {
    title: "Smart Scheduling",
    description:
      "Schedule communication based on membership dates and class bookings.",
    icon: CalendarClock,
  },
  {
    title: "Template Management",
    description:
      "Create reusable message templates with personalised customer information.",
    icon: FileText,
  },
  {
    title: "Consent Management",
    description:
      "Respect customer preferences with channel-specific opt-out controls.",
    icon: ShieldCheck,
  },
  {
    title: "Reliable Delivery",
    description:
      "Handle temporary delivery failures with controlled retries and message tracking.",
    icon: RefreshCw,
  },
  {
    title: "Communication Analytics",
    description:
      "Monitor scheduled messages, delivery outcomes and communication activity.",
    icon: ChartNoAxesCombined,
  },
  {
    title: "Automated Workflows",
    description:
      "Build communication sequences for important stages of the member journey.",
    icon: Workflow,
  },
];

export function FeaturesSection() {
  return (
    <section className="section-spacing">
      <div className="site-container">
        <div className="mx-auto mb-14 max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold tracking-[0.2em] text-primary uppercase">
            Powerful Features
          </p>

          <h2 className="font-heading text-4xl font-bold tracking-tight md:text-5xl">
            Everything you need to
            <span className="gradient-text block">
              stay connected.
            </span>
          </h2>

          <p className="mt-5 text-muted-foreground">
            One communication platform designed around the
            everyday needs of gyms and yoga studios.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {features.map((feature) => (
            <GlassCard
              key={feature.title}
              className="group transition-colors duration-300 hover:border-primary/40"
            >
              <div className="mb-6 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <feature.icon className="size-6" />
              </div>

              <h3 className="font-heading text-lg font-semibold">
                {feature.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  );
}