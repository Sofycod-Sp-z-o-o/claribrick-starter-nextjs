import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ThemeScript } from "@/components/ThemeSwitch";
import "./globals.css";

export const metadata: Metadata = {
  title: "Claribrick starter",
  description: "Next.js full-stack + PostgreSQL starter template",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <ThemeScript />
      </head>
      <body>{children}</body>
    </html>
  );
}
