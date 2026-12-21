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
  /** Card photo (the project's banner image). null → the card shows a grey placeholder. */
  cardImageUrl: string | null;
};

/**
 * Backend `Project` item from GET /api/projects/public.
 * `location` and `bannerImageUrl` are not in the public list yet (backend asked to add them) —
 * once they are, the card shows them with no frontend change.
 */
export type ProjectApiItem = {
  id: string;
  slug: string;
  title: string;
  category: string;
  clientName: string | null;
  location?: string | null;
  bannerImageUrl?: string | null;
};
