export type FooterLink = {
  readonly label: string;
  readonly href: string;
};

export type SocialLink = FooterLink & {
  readonly icon: string;
};

export const COMPANY_NAME = "Sri Satya Constructions";

export const FOOTER_LOGO = {
  src:  "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797663598812-d2znj-frame-215.webp",
  alt: COMPANY_NAME,
  width: 425,
  height: 108,
} as const;

export const FOOTER_DESCRIPTION =
  "A trusted construction partner delivering industrial, infrastructure and commercial projects with quality, safety and excellence.";

export const QUICK_LINKS: readonly FooterLink[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about-us" },
  { label: "Projects", href: "/our-projects" },
  { label: "Blog", href: "/blogs" },
  { label: "Contact", href: "/contact-us" },
];

export const SERVICE_LINKS: readonly FooterLink[] = [
  { label: "Industrial & Factory Construction", href: "/services/industrial-construction" },
  { label: "Residential & Multi-Storey Construction", href: "/services/residential-construction" },
  { label: "Site Development & Infrastructure", href: "/services/infrastructure-development" },
  { label: "Building Services & Utilities", href: "/services/building-services-utilities" },
];

export const CONTACT = {
  address: "#372/373, 1st Floor, 13th 'A' Main, 80 Feet Road, Opp: Cambridge Public School Yelahanka New Town, Bangalore - 560064.",
  phone: { label: "+91 98435 55666", href: "tel:+919843555666" },
  email: { label: "contact@srisatya.in", href: "mailto:contact@srisatya.in" },
} as const;

export const SOCIALS: readonly SocialLink[] = [
  { label: "Instagram", href: "#", icon:  "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797663669600-mzu1e-mdi_instagram.webp" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/sri-satya-constructions-ssc/home/", icon: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797663706977-2pg5f-jam_linkedin.webp"},
  { label: "Facebook", href: "#", icon: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797663746623-06lml-jam_facebook.webp" },
];

export const LEGAL_LINKS: readonly FooterLink[] = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Use", href: "/terms-of-use" },
];

export const CREDIT = "Designed & Developed By Geekonomy";

/* Uneven vertical lines above the bottom bar */
export const RULER = {
  height: 72,
  tile: 160,
  step: 10,
  lineWidth: 2,
  heights: [72, 22, 34, 22, 46, 22, 34, 22, 60, 22, 34, 22, 46, 22, 34, 22],
} as const;