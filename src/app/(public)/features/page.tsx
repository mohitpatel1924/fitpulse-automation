import type { Metadata } from "next";
import { PageHeader } from "@/components/marketing/page-header";
import { FeaturesSection } from "@/components/marketing/features-section";
import { WorkflowSection } from "@/components/marketing/workflow-section";
import { CTASection } from "@/components/marketing/cta-section";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Explore FitPulse email automation, WhatsApp messaging, template management, scheduled delivery and customer consent features.",
  alternates: {
    canonical: "/features",
  },
};

export default function FeaturesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Platform Features"
        title="Powerful tools."
        highlight="Simpler communication."
        description="Explore the communication automation capabilities designed for modern gyms, fitness centres and yoga studios."
      />

      <FeaturesSection />

      <WorkflowSection />

      <CTASection />
    </>
  );
}