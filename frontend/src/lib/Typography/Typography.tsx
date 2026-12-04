import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { getTypography, TYPO_FLUID_ATTR, type TypographyVariant } from "@/lib/type-scale";

type OwnProps<T extends ElementType> = {
  variant?: TypographyVariant;
  /** Element to render. Defaults to the variant's semantic tag (h1, p, span…). */
  as?: T;
  className?: string;
  children?: ReactNode;
};

export type TypographyProps<T extends ElementType = "p"> = OwnProps<T> &
  Omit<ComponentPropsWithoutRef<T>, keyof OwnProps<T>>;

/**
 * Fluid, design-token driven text.
 *
 *   <Typography variant="heading-2">Section</Typography>
 *   <Typography variant="heading-1" as="h2">Looks like heading-1, is an h2</Typography>
 *   <Typography variant="body-2" className="text-foreground/70">…</Typography>
 *
 * Tailwind classes in `className` override the variant (the fluid rules live
 * in @layer components, utilities win).
 */
export function Typography<T extends ElementType = "p">({
  variant = "body-2",
  as,
  className,
  style,
  children,
  ...rest
}: TypographyProps<T>) {
  const typo = getTypography(variant);
  const Component: ElementType = as ?? typo.spec.tag;

  return (
    <Component
      {...{ [TYPO_FLUID_ATTR]: "" }}
      data-variant={variant}
      className={cn(className)}
      style={{ ...typo.style, ...style }}
      {...rest}
    >
      {children}
    </Component>
  );
}
