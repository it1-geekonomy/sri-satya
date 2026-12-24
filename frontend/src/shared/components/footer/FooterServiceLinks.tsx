"use client";

import Link from "next/link";
import { getServicesDropdown } from "@/domains/services/api";
import { useApiData } from "@/lib/useApiData";
import { Typography } from "@/lib/Typography";
import { SERVICE_LINKS, type FooterLink } from "@/shared/constants/footer";

export function LinkList({ label, links }: { label: string; links: readonly FooterLink[] }) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-col gap-3.5">
        {links.map(({ label: text, href }) => (
          <li key={href}>
            {/* Links — Helvetica Neue LT Std 45 Light */}
            <Typography as={Link} href={href} variant="body-2" className="font-45-light! text-[#BFBFBF] transition-colors duration-200 hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D12D3F]">
              {text}
            </Typography>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** "Our Services" links from the CMS (admin → Services). The fixed links stay if there are none to show. */
export function FooterServiceLinks() {
  const services = useApiData(getServicesDropdown);
  const links =
    services && services.length > 0
      ? services.map((service) => ({
          label: service.serviceName || service.title,
          href: `/services/${encodeURIComponent(service.slug)}`,
        }))
      : SERVICE_LINKS;

  return <LinkList label="Our services" links={links} />;
}
