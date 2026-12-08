export type AdminNavIcon =
  | "dashboard"
  | "banners"
  | "stats"
  | "projects"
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
