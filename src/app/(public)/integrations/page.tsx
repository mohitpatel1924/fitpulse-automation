import type { Metadata } from "next";
import {
  Mail,
  MessageCircle,
  Workflow,
  Database,
  ArrowUpRight,
  ShieldCheck,
  RefreshCw,
  Webhook,
} from "lucide-react";
import { PageHeader } from "@/components/marketing/page-header";
import { GlassCard } from "@/components/ui/glass-card";
import { CTASection } from "@/components/marketing/cta-section";

export const metadata: Metadata = {
  title: "Integrations",
  description:
    "Explore FitPulse's email, WhatsApp sandbox, workflow automation and database integration architecture.",
  alternates: {
    canonical: "/integrations",
  },
};

const integrations = [
  {
    name: "Resend",
    category: "Email Infrastructure",
    description:
      "Send personalised welcome emails, membership reminders and customer updates through a modern email API.",
    icon: Mail,
    website: "https://resend.com",
    environment: "Test Environment",
    capabilities: [
      "Transactional emails",
      "Delivery tracking",
      "Email templates",
      "Webhook notifications",
    ],
  },
  {
    name: "Twilio",
    category: "WhatsApp Messaging",
    description:
      "Connect with opted-in fitness members through the Twilio WhatsApp sandbox.",
    icon: MessageCircle,
    website: "https://www.twilio.com",
    environment: "Sandbox Environment",
    capabilities: [
      "WhatsApp messaging",
      "Delivery status callbacks",
      "Approved message templates",
      "Inbound message handling",
    ],
  },
  {
    name: "Inngest",
    category: "Workflow Automation",
    description:
      "Coordinate scheduled communication, background tasks and controlled message retries.",
    icon: Workflow,
    website: "https://www.inngest.com",
    environment: "Development Environment",
    capabilities: [
      "Scheduled workflows",
      "Background execution",
      "Failure handling",
      "Retry management",
    ],
  },
  {
    name: "PostgreSQL",
    category: "Database Infrastructure",
    description:
      "Manage customer records, communication templates, scheduled messages and delivery history.",
    icon: Database,
    website: "https://www.postgresql.org",
    environment: "Local Development",
    capabilities: [
      "Customer management",
      "Message persistence",
      "Consent records",
      "Communication history",
    ],
  },
];

const safeguards = [
  {
    title: "Secure Integration",
    description:
      "Server-side credential management and protected API communication.",
    icon: ShieldCheck,
  },
  {
    title: "Controlled Retries",
    description:
      "Retry temporary failures while preventing duplicate message delivery.",
    icon: RefreshCw,
  },
  {
    title: "Webhook Verification",
    description:
      "Validate incoming provider callbacks before processing delivery updates.",
    icon: Webhook,
  },
];

export default function IntegrationsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Connected Infrastructure"
        title="Powerful integrations."
        highlight="One connected platform."
        description="Explore the technology selected to power reliable and secure fitness communication automation."
      />

      <section className="section-spacing">
        <div className="site-container">
          <div className="grid gap-6 lg:grid-cols-2">
            {integrations.map((integration) => (
              <GlassCard
                key={integration.name}
                className="transition-colors hover:border-primary/40"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="brand-gradient flex size-14 items-center justify-center rounded-xl">
                    <integration.icon className="size-7" />
                  </div>

                  <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs text-primary">
                    {integration.environment}
                  </span>
                </div>

                <p className="mt-6 text-xs font-medium uppercase tracking-wider text-primary">
                  {integration.category}
                </p>

                <h2 className="font-heading mt-2 text-3xl font-bold">
                  {integration.name}
                </h2>

                <p className="mt-4 leading-relaxed text-muted-foreground">
                  {integration.description}
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {integration.capabilities.map((capability) => (
                    <div
                      key={capability}
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <span className="size-1.5 rounded-full bg-primary" />
                      {capability}
                    </div>
                  ))}
                </div>

                <a
                  href={integration.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                  Explore Technology
                  <ArrowUpRight className="size-4" />
                </a>
              </GlassCard>
            ))}
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Integration capabilities represent the planned
            architecture. Live connection status will be
            available in the administration dashboard.
          </p>
        </div>
      </section>

      <section className="section-spacing border-y border-border bg-card/30">
        <div className="site-container">
          <h2 className="font-heading mb-12 text-center text-4xl font-bold">
            Designed for reliability.
          </h2>

          <div className="grid gap-6 md:grid-cols-3">
            {safeguards.map((item) => (
              <GlassCard key={item.title}>
                <item.icon className="mb-5 size-8 text-primary" />

                <h3 className="font-heading text-xl font-semibold">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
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