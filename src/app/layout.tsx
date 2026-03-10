import { ConvexAuthNextjsServerProvider } from "@convex-dev/auth/nextjs/server";
import type { Metadata } from "next";
import { Fraunces, Space_Grotesk } from "next/font/google";
import { ReactNode } from "react";
import { AppClientProviders } from "@/components/providers/AppClientProviders";
import { SiteFrame } from "@/components/ui/SiteFrame";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display"
});

const sans = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans"
});

export const metadata: Metadata = {
  title: "Ashfall Investigative Collective",
  description: "Solve atmospheric investigative cases one objective at a time."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <ConvexAuthNextjsServerProvider>
          <AppClientProviders>
            <SiteFrame>{children}</SiteFrame>
          </AppClientProviders>
        </ConvexAuthNextjsServerProvider>
      </body>
    </html>
  );
}
