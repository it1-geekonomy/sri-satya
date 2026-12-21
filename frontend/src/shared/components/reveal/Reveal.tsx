"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Small wait between cards in the same row, so they appear one after another (left → right). */
const DELAYS = ["delay-0", "delay-150", "delay-300"] as const;

type RevealProps = {
  children: ReactNode;
  /** Position in the row (0, 1, 2 …) — sets the small delay. */
  index?: number;
  className?: string;
};

/**
 * Fades its content in and slides it up a little the first time it scrolls into view.
 * "Reduce motion" users get no animation (content is simply shown).
 */
export function Reveal({ children, index = 0, className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-visible={visible}
      className={cn(
        "h-full translate-y-6 opacity-0 transition-[opacity,translate] duration-700 ease-out data-[visible=true]:translate-y-0 data-[visible=true]:opacity-100 motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none",
        DELAYS[index % DELAYS.length],
        className,
      )}
    >
      {children}
    </div>
  );
}
