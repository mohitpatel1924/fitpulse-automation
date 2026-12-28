import Link from "next/link";
import { Code2, ArrowUpRight, Activity } from "lucide-react";
import { Logo } from "@/components/brand/logo";

const footerGroups = [
  {
    title: "Platform",
    links: [
      { label: "Home", href: "/" },
      { label: "Features", href: "/features" },
      { label: "Integrations", href: "/integrations" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About FitPulse", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

const technologies = [
  "Next.js",
  "TypeScript",
  "PostgreSQL",
  "Resend",
  "Twilio",
  "Inngest",
];

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-card/30">
      <div className="site-container py-16">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Smarter communication for gyms, fitness centres
              and yoga studios.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-2 text-xs font-medium text-primary">
              <Activity className="size-4" />
              Sandbox Project
            </div>
          </div>

          {footerGroups.map((group) => (
            <div key={group.title}>
              <h3 className="font-heading mb-5 font-semibold">
                {group.title}
              </h3>

              <div className="space-y-3">
                {group.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="block text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}

          <div>
            <h3 className="font-heading mb-5 font-semibold">
              Technology Stack
            </h3>

            <div className="flex flex-wrap gap-2">
              {technologies.map((technology) => (
                <span
                  key={technology}
                  className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-muted-foreground"
                >
                  {technology}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-5 border-t border-border pt-7 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-muted-foreground">
              © 2026 FitPulse.
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Built for fitness communication automation.
            </p>
          </div>

          <a
            href="https://github.com/mohitpatel1924"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <Code2 className="size-4" />
            Developer GitHub
            <ArrowUpRight className="size-3" />
          </a>
        </div>
      </div>
    </footer>
  );
}