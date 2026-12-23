/** Only what a home row needs from a CMS service: its slug, and its title to match the row. */
export interface CmsServiceSlug {
  slug: string;
  title: string;
}

const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/**
 * Link of a home row: /services/<slug of the CMS service>.
 * The CMS service is found by (1) the same slug as the row id, (2) the same title, (3) the same position in the list.
 * If nothing is found (or the CMS has not answered yet), the row keeps its own link.
 */
export function resolveServiceHref(
  cmsServices: readonly CmsServiceSlug[],
  row: { id: string; title: string; fallbackHref: string },
  index: number,
): string {
  const match =
    cmsServices.find((service) => service.slug === row.id) ??
    cmsServices.find((service) => normalize(service.title) === normalize(row.title)) ??
    cmsServices[index];

  return match ? `/services/${match.slug}` : row.fallbackHref;
}
