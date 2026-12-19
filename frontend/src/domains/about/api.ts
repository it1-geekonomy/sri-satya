import { getPublic } from "@/lib/api";
import type { MarqueeLogo } from "@/shared/components/marquee/LogoMarquee";
import type { Certificate, CertificationApiItem, ClientApiItem, Leader, TeamApiItem } from "./types";

/**
 * Published leaders from the CMS (admin → Teams), already sorted by display order.
 * Empty list if the API is down.
 */
export async function getLeaders(): Promise<Leader[]> {
  const team = await getPublic<TeamApiItem[]>("/teams/public");
  return (team ?? []).map((member) => ({
    id: member.id,
    name: member.fullName,
    role: member.designation,
    image: member.teamImageUrl,
  }));
}

/**
 * Published certificates from the CMS (admin → Certifications), already sorted by display order.
 * The API has no title field yet, so the alt text is generic.
 * Empty list if the API is down.
 */
export async function getCertificates(): Promise<Certificate[]> {
  const certificates = await getPublic<CertificationApiItem[]>("/certifications/public");
  return (certificates ?? []).map((certificate, index) => ({
    id: certificate.id,
    src: certificate.certificateImageUrl,
    alt: `Sri Satya Constructions certificate ${index + 1}`,
  }));
}

/**
 * Published client logos from the CMS (admin → Clients), oldest first (the API has no display order).
 * The API sends no image size, so width/height are a nominal 2:1 for next/image —
 * the logo still shows in its real shape (height fixed by the row, width automatic).
 * The endpoint is paginated (default 20), so we ask for its maximum of 100.
 * Empty list if the API is down.
 */
export async function getClientLogos(): Promise<MarqueeLogo[]> {
  const clients = await getPublic<ClientApiItem[]>("/clients/published?limit=100");
  return (clients ?? []).map((client) => ({
    id: client.id,
    name: client.name,
    src: client.logoUrl,
    width: 400,
    height: 200,
  }));
}
