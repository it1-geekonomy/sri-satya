type ArrowRightIconProps = {
  className?: string;
};

/** Thin right arrow used in "Read more →" / "Load more →" buttons. Figma: fi_120827 (19 × 10). Colour follows the text (currentColor). */
export function ArrowRightIcon({ className }: ArrowRightIconProps) {
  return (
    <svg viewBox="0 0 19 11" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M13.53 0 12.7.83l3.7 3.7H0V5.7h16.4l-3.7 3.7.83.83 5.12-5.12L13.53 0Z" />
    </svg>
  );
}
