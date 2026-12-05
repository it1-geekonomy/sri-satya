import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Typography } from "@/lib/Typography";
import { cn } from "@/lib/cn";
import { ArrowRightIcon } from "@/shared/components/icons/ArrowRightIcon";

type ArrowButtonProps = {
  children: ReactNode;
  /**
   * `button` = a real button (e.g. "Load more").
   * `span` = looks like a button inside a link card (e.g. "Read more"); the card itself is the link.
   */
  as?: "button" | "span";
  /** `self` = turns red when this button is hovered; `group` = when the parent `group` (the card) is hovered. */
  hoverWith?: "self" | "group";
  className?: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className">;

/**
 * Figma: "Read more →" / "Load more →" button (Component 19 / 59, 155 × 47).
 * Default: black border, black text. Hover (Figma variant): #6b1720 background, white text, no border.
 */
export function ArrowButton({ children, as = "button", hoverWith = "self", className, ...rest }: ArrowButtonProps) {
  const classes = cn(
    "inline-flex shrink-0 items-center gap-3 border border-[#000000] py-3.5 pr-3 pl-5 text-[#000000] transition-colors duration-200 motion-reduce:transition-none",
    hoverWith === "group"
      ? "group-hover:border-transparent group-hover:bg-[#6b1720] group-hover:text-[#ffffff]"
      : "hover:border-transparent hover:bg-[#6b1720] hover:text-[#ffffff] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1720]",
    className,
  );

  const content = (
    <>
      <Typography variant="button-1" as="span" className="font-55-roman">
        {children}
      </Typography>
      <ArrowRightIcon className="h-2.5 w-5" />
    </>
  );

  if (as === "span") return <span className={classes}>{content}</span>;

  return (
    <button type="button" className={cn(classes, "cursor-pointer")} {...rest}>
      {content}
    </button>
  );
}
