import type { Metadata } from "next";
import {
  MessageCircle,
  Mail,
  ShieldCheck,
  Code,
} from "lucide-react";
import { PageHeader } from "@/components/marketing/page-header";
import { GlassCard } from "@/components/ui/glass-card";
import { ContactForm } from "@/components/marketing/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Explore FitPulse communication automation and submit a demonstration enquiry.",
  alternates: {
    canonical: "/contact",
  },
};

const topics = [
  {
    title: "Email Automation",
    description:
      "Welcome messages and membership communication.",
    icon: Mail,
  },
  {
    title: "WhatsApp Integration",
    description:
      "Sandbox messaging and scheduled reminders.",
    icon: MessageCircle,
  },
  {
    title: "Secure Communication",
    description:
      "Customer consent, preferences and opt-out handling.",
    icon: ShieldCheck,
  },
  {
    title: "Technical Integration",
    description:
      "API configuration and developer documentation.",
    icon: Code,
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Get In Touch"
        title="Start a conversation."
        highlight="Build stronger connections."
        description="Explore how communication automation can support your gym, fitness centre or yoga studio."
      />

      <section className="section-spacing">
        <div className="site-container grid gap-10 lg:grid-cols-[1fr_1.5fr]">
          <div className="space-y-5">
            {topics.map((topic) => (
              <GlassCard key={topic.title}>
                <div className="flex items-start gap-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <topic.icon className="size-6" />
                  </div>

                  <div>
                    <h2 className="font-heading text-lg font-semibold">
                      {topic.title}
                    </h2>

                    <p className="mt-2 text-sm text-muted-foreground">
                      {topic.description}
                    </p>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>

          <GlassCard glow className="p-6 md:p-10">
            <h2 className="font-heading text-3xl font-bold">
              Tell us about your business.
            </h2>

            <p className="mb-8 mt-3 text-sm text-muted-foreground">
              Complete the demonstration form below.
            </p>

            <ContactForm />
          </GlassCard>
        </div>
      </section>
    </>
  );
}