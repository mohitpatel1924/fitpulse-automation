import {
  Mail,
  MessageCircle,
  Workflow,
  Database,
} from "lucide-react";

const integrations = [
  {
    name: "Resend",
    description: "Email Delivery",
    icon: Mail,
  },
  {
    name: "Twilio",
    description: "WhatsApp Sandbox",
    icon: MessageCircle,
  },
  {
    name: "Inngest",
    description: "Workflow Automation",
    icon: Workflow,
  },
  {
    name: "PostgreSQL",
    description: "Data Management",
    icon: Database,
  },
];

export function IntegrationSection() {
  return (
    <section className="border-y border-border bg-card/30 py-12">
      <div className="site-container">
        <p className="mb-8 text-center text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          Our Integration Stack
        </p>

        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {integrations.map((integration) => (
            <div
              key={integration.name}
              className="flex flex-col items-center justify-center gap-3 text-center sm:flex-row sm:text-left"
            >
              <div className="flex size-12 items-center justify-center rounded-xl border border-border bg-background text-primary">
                <integration.icon className="size-6" />
              </div>

              <div>
                <h3 className="font-heading text-lg font-semibold">
                  {integration.name}
                </h3>

                <p className="text-xs text-muted-foreground">
                  {integration.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}