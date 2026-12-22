export type ProjectContentItem =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "image"; src: string; alt: string };

export const p = (text: string): ProjectContentItem => ({
  type: "paragraph",
  text,
});

export const img = (src: string, alt: string): ProjectContentItem => ({
  type: "image",
  src,
  alt,
});

export type ProjectSectionItem =
  | { type: "text"; title: string; content: string }
  | { type: "table"; title: string; rows: { label: string; value: string }[] }
  | { type: "highlights"; title: string; items: { value: string; label: string }[] };
export interface ProjectDetailItem {
  label: string;
  value: string;
}

export interface ProjectHighlightItem {
  value: string;
  label: string;
}

export interface ProjectStructuredSections {
  metaItems: string[];
  overviewParagraphs: string[];
  architecturalDesign: string;
  projectDetails: ProjectDetailItem[];
  projectListing: string;
  keyHighlights: ProjectHighlightItem[];
  scopeOfWork?: string;
  engineeringExecution?: string;
  projectInsights?: ProjectDetailItem[];
}

export interface Project {
  slug: string;
  title: string;
  subtitle: string;
  category?: string;
  sector?: string;
  completionStatus?: string;
  clientName: string;
  location: string;
  services?: string;
  projectCost?: string;
  heroImage: string;
  heroImageAlt: string;
  /** Card photo for listing / related cards. Falls back to the banner when missing. */
  cardImageUrl?: string | null;
  content: ProjectContentItem[];
  sections?: ProjectSectionItem[];
  structuredSections?: ProjectStructuredSections;
  gallery: string[];
  galleryNote?: string;
  relatedSlugs?: string[];
}
