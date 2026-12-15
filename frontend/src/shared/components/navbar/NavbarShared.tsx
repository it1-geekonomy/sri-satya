import type { ReactNode } from "react";
import Link from "next/link";
import { Typography } from "@/lib/Typography";
import { CTA, type NavItem } from "@/shared/constants/navbar";

/* ─────────────────────────── Shared styles ─────────────────────────── */

export const FOCUS_RING = "focus-visible:outline-2 focus-visible:outline-[#772427]";
/* Nav links: Helvetica Neue LT Std 55 Roman · active link: 65 Medium */
export const LINK_BASE = `text-black uppercase font-55-roman! aria-[current=page]:font-65-medium! ${FOCUS_RING}`;
export const FADE_HOVER = "transition-opacity hover:opacity-60";
export const NO_MOTION = "motion-reduce:transition-none";

/* ───────────────────────────── Primitives ───────────────────────────── */

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={path} />
    </svg>
  );
}

export const ArrowIcon = ({ className }: { className?: string }) => (
  <Icon path="M4 12h16M14 6l6 6-6 6" className={className} />
);

export const ChevronIcon = ({ className }: { className?: string }) => <Icon path="M6 9l6 6 6-6" className={className} />;

type NavLinkProps = NavItem & {
  active: boolean;
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
};

export function NavLink({ label, href, active, className = "", children, onClick }: NavLinkProps) {
  return (
    <Typography
      as={Link}
      variant="body"
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`${LINK_BASE} ${FADE_HOVER} focus-visible:outline-offset-4 ${className}`}
    >
      {label}
      {children}
    </Typography>
  );
}

/* ───────────────────────────── CTA button ───────────────────────────── */

type CtaButtonProps = {
  className?: string;
  compact?: boolean;
  onClick?: () => void;
};

export function CtaButton({ className = "", compact = false, onClick }: CtaButtonProps) {
  return (
    <Typography
      as={Link}
      variant="body-4"
      href={CTA.href}
      onClick={onClick}
      className={`group flex items-stretch bg-black font-55-roman! whitespace-nowrap text-white uppercase focus-visible:outline-offset-2 ${FOCUS_RING} ${
        compact ? "h-11" : "h-[52px] lg:h-11 xl:h-[62px]"
      } ${className}`}
    >
      <span className="flex flex-1 items-center px-5 lg:px-3 xl:px-5">{CTA.label}</span>
      <span className="flex w-12 shrink-0 items-center justify-center bg-[#772427] lg:w-10 xl:w-[53px]">
        <ArrowIcon
          className={`size-6 text-white transition-transform duration-300 group-hover:translate-x-1 lg:size-5 xl:size-6 ${NO_MOTION}`}
        />
      </span>
    </Typography>
  );
}