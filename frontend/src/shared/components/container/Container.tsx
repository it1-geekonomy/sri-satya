import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type ContainerProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Page width wrapper — Figma desktop frames are 1920px with 120px side margins.
 * Side padding steps down on smaller screens.
 */
export function Container({ children, className }: ContainerProps) {
  return (
    <div className={cn("mx-auto w-full max-w-[1920px] px-5 sm:px-8 lg:px-16 2xl:px-30", className)}>
      {children}
    </div>
  );
}
