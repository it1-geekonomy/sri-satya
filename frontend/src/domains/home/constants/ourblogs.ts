export type BlogPost = {
  id: string;
  day: string;
  month: string;
  title: string;
  description: string;
  href: string;
  image: { src: string; alt: string };
};

export const BLOGS_LABEL = "Our Blog & Insights";
export const BLOGS_HEADING = "Latest Insights in Construction";
export const BLOGS_CTA = { label: "View all blogs", href: "/blogs" } as const;
export const BLOGS_CAROUSEL_LABEL = "Latest blog posts";
export const BLOG_READ_MORE_LABEL = "Read more";

export const BLOG_POSTS: readonly BlogPost[] = [
  {
    id: "building-with-confidence",
    day: "01",
    month: "Nov",
    title: "Building with Confidence: The Importance of Quality Construction",
    description:
      "Strong project coordination, attention to quality, and disciplined execution are essential to delivering successful industrial construction projects.",
    href: "/blogs",
    image: {
      src: "/ourblogs/blog1.png",
      alt: "Two construction engineers reviewing blueprints on site",
    },
  },
  {
    id: "blueprint-to-reality",
    day: "15",
    month: "Sep",
    title: "From Blueprint to Reality: Understanding the Construction Process",
    description:
      "Explore the key stages of construction, from initial planning and structural design to execution and project completion.",
    href: "/blogs",
    image: {
      src: "/ourblogs/blog2.png",
      alt: "Architect marking up construction blueprints beside a hard hat",
    },
  },
];