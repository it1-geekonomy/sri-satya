import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import { cn } from "@/lib/cn";
import "./globals.css";

export const metadata: Metadata = {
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
