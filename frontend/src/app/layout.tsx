import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import { cn } from "@/lib/cn";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  process.env.SITE_URL?.trim() ||
  (process.env.NEXT_PUBLIC_API_URL
    ? process.env.NEXT_PUBLIC_API_URL.replace(/\/api\/?$/, "")
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Sri Satya Constructions",
    template: "%s | Sri Satya Constructions",
  },
  description: "Sri Satya Constructions",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn(fontVariables, "h-full antialiased")}>
      <body className="flex min-h-full flex-col font-secondary">{children}</body>
    </html>
  );
}
