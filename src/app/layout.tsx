import type { Metadata } from "next";
import type { ReactNode } from "react";
import { geist, geistMono, spaceGrotesk } from "@/config/fonts";
import { siteConfig } from "@/config/site";
import { AppProvider } from "@/providers/app-provider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),

  title: {
    default: "FitPulse | Fitness Communication Automation",
    template: "%s | FitPulse",
  },

  description: siteConfig.description,

  applicationName: siteConfig.name,

  keywords: [
    "fitness automation",
    "gym management",
    "WhatsApp automation",
    "email automation",
    "yoga studio communication",
    "membership reminders",
    "fitness CRM",
  ],

  openGraph: {
    title: "FitPulse",
    description: siteConfig.description,
    siteName: siteConfig.name,
    locale: "en_IN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geist.variable} ${geistMono.variable} ${spaceGrotesk.variable} font-body antialiased`}
      >
        <AppProvider>
          {children}
        </AppProvider>
      </body>
    </html>
  );
}