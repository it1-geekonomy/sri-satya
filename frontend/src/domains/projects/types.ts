/**
 * Project as shown on the Our Projects listing.
 * Filled from the backend `Project` list (GET /api/projects/public) — see ../api.ts.
 */
export type ProjectSummary = {
  slug: string;
  title: string;
  category: string;
  clientName: string | null;
  location: string | null;
  /** CMS "Completion Status" (e.g. Completed, Ongoing). Empty → no status tag on the card. */
  completionStatus?: string | null;
  /** Card photo (CMS "Card Image", else the banner image). null → the card shows a grey placeholder. */
  cardImageUrl: string | null;
};

/**
 * Backend `Project` item from GET /api/projects/public (only the fields the listing card uses).
 */
export type ProjectApiItem = {
  id: string;
  slug: string;
  title: string;
  category: string;
  clientName: string | null;
  location?: string | null;
  completionStatus?: string | null;
  /** CMS "Card Image" — the photo on the project card. */
  cardImageUrl?: string | null;
  /** CMS "Banner Image" — used on the card only for older projects without a card image. */
  bannerImageUrl?: string | null;
};
