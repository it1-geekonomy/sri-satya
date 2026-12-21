type ChevronRightIconProps = {
  className?: string;
};

/** Thin right chevron ( › ) for carousel arrows. Rotate 180° for ‹. Colour follows the text (currentColor). */
export function ChevronRightIcon({ className }: ChevronRightIconProps) {
  return (
    <svg
      viewBox="0 0 12 22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M1 1l10 10L1 21" />
    </svg>
  );
}
