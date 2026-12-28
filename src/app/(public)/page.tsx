import type { Metadata } from "next";
import { HeroSection } from "@/components/marketing/hero-section";
import { IntegrationSection } from "@/components/marketing/integration-section";
import { FeaturesSection } from "@/components/marketing/features-section";
import { WorkflowSection } from "@/components/marketing/workflow-section";
import { CTASection } from "@/components/marketing/cta-section";
import { StructuredData } from "@/components/seo/structured-data";
export const metadata: Metadata = {
  title: {
    absolute: "FitPulse | Fitness Communication Automation",
  },
  description:
    "Automate email and WhatsApp communication, membership reminders, welcome messages and customer updates for gyms and yoga studios.",
  alternates: {
    canonical: "/",
  },
};
export default function HomePage() {
  return (
    <>
      <StructuredData />
      <HeroSection />
      <IntegrationSection />
      <FeaturesSection />
      <WorkflowSection />
      <CTASection />
    </>
  );
}