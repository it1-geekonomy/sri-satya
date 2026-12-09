export type AdminNavIcon =
  | "dashboard"
  | "banners"
  | "stats"
  | "projects"
  | "services"
  | "blogs"
  | "clients"
  | "certifications"
  | "teams"
  | "legal"
  | "leads"
  | "users";

export type AdminNavItem = {
  readonly label: string;
  readonly href: string;
  readonly icon: AdminNavIcon;
};

export type AdminNavGroup = {
  readonly title: string;
  readonly items: readonly AdminNavItem[];
};

export const ADMIN_NAV_GROUPS: readonly AdminNavGroup[] = [
  {
    title: "Overview",
    items: [{ label: "Dashboard", href: "/admin", icon: "dashboard" }],
  },
  {
    title: "Home Page",
    items: [
      { label: "Home Banners", href: "/admin/home-banners", icon: "banners" },
      { label: "Home Stats", href: "/admin/home-stats", icon: "stats" },
    ],
  },
  {
    title: "Content",
    items: [
      { label: "Projects", href: "/admin/projects", icon: "projects" },
      { label: "Services", href: "/admin/services", icon: "services" },
      { label: "Blogs", href: "/admin/blogs", icon: "blogs" },
      { label: "Clients", href: "/admin/clients", icon: "clients" },
      { label: "Certifications", href: "/admin/certifications", icon: "certifications" },
      { label: "Teams", href: "/admin/teams", icon: "teams" },
      { label: "Privacy & Terms", href: "/admin/legal-documents", icon: "legal" },
    ],
  },
  {
    title: "Enquiries & Access",
    items: [
      { label: "Leads & Contact", href: "/admin/leads-contact", icon: "leads" },
      { label: "Users", href: "/admin/users", icon: "users" },
    ],
  },
];

export function isAdminNavActive(pathname: string, href: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

const ADMIN_PATH_TITLES: { prefix: string; title: string }[] = [
  { prefix: "/admin/home-banners", title: "Home Banners" },
  { prefix: "/admin/home-stats", title: "Home Stats" },
  { prefix: "/admin/projects", title: "Projects" },
  { prefix: "/admin/services", title: "Services" },
  { prefix: "/admin/blogs", title: "Blogs" },
  { prefix: "/admin/clients", title: "Clients" },
  { prefix: "/admin/certifications", title: "Certifications" },
  { prefix: "/admin/teams", title: "Teams" },
  { prefix: "/admin/legal-documents", title: "Privacy & Terms" },
  { prefix: "/admin/leads-contact", title: "Leads & Contact" },
  { prefix: "/admin/users", title: "Users" },
  { prefix: "/admin/login", title: "Sign in" },
];

export function getAdminPageTitle(pathname: string): string {
  if (pathname === "/admin" || pathname === "/admin/") return "Dashboard";
  const match = ADMIN_PATH_TITLES.find(
    (entry) => pathname === entry.prefix || pathname.startsWith(`${entry.prefix}/`),
  );
  return match?.title ?? "CMS";
}
