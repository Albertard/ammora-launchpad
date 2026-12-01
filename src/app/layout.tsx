import type { Metadata } from "next";
import "./globals.css";
import AppShell from "@/components/AppShell";
import { BRAND } from "@/lib/config";

export const metadata: Metadata = {
  title: `${BRAND.name} — Ammora Launchpad (DEMO)`,
  description: BRAND.tagline,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
