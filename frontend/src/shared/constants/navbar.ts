
export type NavItem = {
  readonly label: string;
  readonly href: string;
};

export const NAV_LINKS: readonly NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about-us" },
  { label: "Our Projects", href: "/our-projects" },
  { label: "Services", href: "" },
  { label: "Blogs", href: "/blogs" },
  { label: "Contact Us", href: "/contact-us" },
];

export const CTA: NavItem = {
  label: "Discuss the project",
  href: "/contact-us",
};

export const LOGO = {
  src:  "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797663549287-bxvem-ssc-final-logo-3.webp",
  alt: "Sri Satya Constructions",
  width: 170,
  height: 48,
} as const;

export const MOBILE_MENU_ID = "mobile-menu";

/** Must match Tailwind's lg breakpoint (1024px). */
export const DESKTOP_MEDIA_QUERY = "(min-width: 1024px)";

export const SCROLL = {
  hideAfter: 80,
  delta: 6,
} as const;

/** Services dropdown and mobile accordion. */
export const SERVICES_LABEL = "services";

export const SERVICE_ITEMS: readonly NavItem[] = [
  {
    label: "Industrial Construction",
    href: "/services/industrial-construction",
  },
  {
    label: "Residential Construction",
    href: "/services/residential-construction",
  },
  {
    label: "Infrastructure Development",
    href: "/services/infrastructure-development",
  },
  {
    label: "Building Services & Utilities",
    href: "/services/building-services-utilities",
  },
];

/** Stagger delays for 6 navigation links + CTA. */
export const STAGGER_DELAYS = [
  "delay-[120ms]",
  "delay-[165ms]",
  "delay-[210ms]",
  "delay-[255ms]",
  "delay-[300ms]",
  "delay-[345ms]",
  "delay-[390ms]",
] as const;

export const isActiveRoute = (
  pathname: string,
  href: string,
): boolean =>
  href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);

export const getStaggerDelay = (
  index: number,
  open: boolean,
): string =>
  open
    ? STAGGER_DELAYS[
        Math.min(index, STAGGER_DELAYS.length - 1)
      ]
    : "delay-0";

export const isServicesItem = (item: NavItem): boolean =>
  item.label.trim().toLowerCase() === SERVICES_LABEL;
