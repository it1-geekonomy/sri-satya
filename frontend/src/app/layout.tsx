import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import { cn } from "@/lib/cn";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Sri Satya",
    template: "%s | Sri Satya",
  },
  description: "Sri Satya",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn(fontVariables, "h-full antialiased")}>
      <body className="flex min-h-full flex-col font-secondary">{children}</body>
    </html>
  );
}
