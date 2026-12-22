export const siteConfig = {
  name: "FitPulse",
  tagline: "Smarter Communication. Stronger Connections.",
  description:
    "A communication automation platform for gyms, fitness centres and yoga studios.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  locale: "en-IN",
  timezone: "Asia/Kolkata",
  navigation: [
    { label: "Home", href: "/" },
    { label: "Features", href: "/features" },
    { label: "Integrations", href: "/integrations" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
} as const;