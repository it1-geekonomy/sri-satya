/**
 * Project as shown on the Our Projects listing.
 * Field names match the backend `Project` model (GET /api/projects/public),
 * so switching from static data to the API later needs no component changes.
 */
export type ProjectSummary = {
  slug: string;
  title: string;
  category: string;
  clientName: string;
  location: string;
  cardImageUrl: string;
};
