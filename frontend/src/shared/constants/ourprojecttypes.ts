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

export interface Project {
  slug: string;
  title: string;
  subtitle: string;
  clientName: string;
  location: string;
  services?: string;
  projectCost?: string;
  heroImage: string;
  heroImageAlt: string;
  content: ProjectContentItem[];
  gallery: string[];
  relatedSlugs?: string[];
}
