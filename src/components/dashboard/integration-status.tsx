import {
  Mail,
  MessageCircle,
  Workflow,
  Database,
  Plug,
} from "lucide-react";

const integrations = [
  {
    name: "Resend",
    description: "Email delivery",
    icon: Mail,
    status: "Not configured",
  },
  {
    name: "Twilio",
    description: "WhatsApp sandbox",
    icon: MessageCircle,
    status: "Not configured",
  },
  {
    name: "Inngest",
    description: "Background workflows",
    icon: Workflow,
    status: "Not configured",
  },
  {
    name: "PostgreSQL",
    description: "Application database",
    icon: Database,
    status: "Not verified",
  },
];

export function IntegrationStatus() {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-lg font-semibold">
            Integrations
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Service configuration status
          </p>
        </div>

        <Plug className="size-5 text-primary" />
      </div>

      <div className="mt-5 divide-y divide-border">
        {integrations.map((integration) => (
          <div
            key={integration.name}
            className="flex items-center gap-3 py-4"
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/50">
              <integration.icon className="size-5 text-muted-foreground" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">
                {integration.name}
              </p>

              <p className="text-xs text-muted-foreground">
                {integration.description}
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-[10px] font-medium text-amber-600 dark:text-amber-400">
              <span className="size-1.5 rounded-full bg-amber-500" />
              {integration.status}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-3 rounded-xl border border-primary/15 bg-primary/5 p-3">
        <p className="text-xs leading-relaxed text-muted-foreground">
          FitPulse uses sandbox and development environments
          for safe integration testing.
        </p>
      </div>
    </section>
  );
}