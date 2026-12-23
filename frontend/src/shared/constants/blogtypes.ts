export type BlogContentItem =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "html"; html: string }
  | {
      type: "image";
      src: string;
      alt: string;
    };

export const p = (text: string): BlogContentItem => ({
  type: "paragraph",
  text,
});

export const img = (
  src: string,
  alt: string,
): BlogContentItem => ({
  type: "image",
  src,
  alt,
});

export interface Blog {
  slug: string;
  title: string;
  subtitle: string;
  heroImage: string;
  heroImageAlt: string;
  content: BlogContentItem[];
  relatedSlugs?: string[];
}
