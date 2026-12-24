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

function hrefForSlug(slug: string): string {
  return `/services/${encodeURIComponent(slug)}`;
}

/**
 * Link of a home row: /services/<slug of the CMS service>.
 * Match by the row id, then by the slug already on the row link, then by title.
 * List position is not used, because a different order would open the wrong service.
 */
export function resolveServiceHref(
  cmsServices: readonly CmsServiceSlug[],
  row: { id: string; title: string; fallbackHref: string },
): string {
  const fallbackSlug = row.fallbackHref.replace(/^\/services\//, "");
  const match =
    cmsServices.find((service) => service.slug === row.id) ??
    cmsServices.find((service) => service.slug === fallbackSlug) ??
    cmsServices.find((service) => normalize(service.title) === normalize(row.title));

  return match ? hrefForSlug(match.slug) : row.fallbackHref;
}
