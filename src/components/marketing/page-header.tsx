import type { ReactNode } from "react";

type PageHeaderProps = {
  eyebrow: string;
  title: string;
  highlight?: string;
  description: string;
  children?: ReactNode;
};

export function PageHeader({
  eyebrow,
  title,
  highlight,
  description,
  children,
}: PageHeaderProps) {
  return (
    <section className="relative isolate overflow-hidden border-b border-border">
      <div
        aria-hidden="true"
        className="grid-background pointer-events-none absolute inset-0 -z-10 opacity-20"
      />

      <div
        aria-hidden="true"
        className="ambient-glow pointer-events-none absolute left-1/2 top-0 -z-10 size-600px -translate-x-1/2"
      />

      <div className="site-container py-24 text-center md:py-32">
        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          {eyebrow}
        </p>

        <h1 className="font-heading mx-auto max-w-4xl text-5xl font-bold tracking-tight md:text-7xl">
          {title}

          {highlight && (
            <span className="gradient-text block">
              {highlight}
            </span>
          )}
        </h1>

        <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          {description}
        </p>

        {children && (
          <div className="mt-8">{children}</div>
        )}
      </div>
    </section>
  );
}