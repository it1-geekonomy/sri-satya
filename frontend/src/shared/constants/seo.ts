import type { Metadata } from "next";

export type SeoEntry = {
  title: string;
  description: string;
};

export const STATIC_PAGE_SEO = {
  home: {
    path: "/",
    title: "Sri Satya | Construction Company in Bangalore",
    description:
      "Sri Satya Constructions is a Bangalore-based company delivering quality construction and infrastructure solutions with reliability and excellence.",
  },
  aboutUs: {
    path: "/about-us",
    title: "About Sri Satya | Bangalore Construction Company",
    description:
      "Learn about Sri Satya Constructions, a Bangalore-based company focused on quality construction, infrastructure and reliable project execution.",
  },
  ourProjects: {
    path: "/our-projects",
    title: "Projects | Sri Satya Constructions Bangalore",
    description:
      "Explore projects by Sri Satya Constructions, a Bangalore-based company focused on quality construction, infrastructure and dependable execution.",
  },
  services: {
    path: "/services",
    title: "Construction Services in Bangalore | Sri Satya",
    description:
      "Explore construction services in Bangalore by Sri Satya Constructions, including industrial, residential and infrastructure development.",
  },
  blogs: {
    path: "/blogs",
    title: "Construction Blogs | Sri Satya Bangalore",
    description:
      "Read the latest construction and infrastructure insights, industry trends and updates from Sri Satya Constructions, serving Bangalore and beyond.",
  },
  contactUs: {
    path: "/contact-us",
    title: "Contact Sri Satya | Construction Company Bangalore",
    description:
      "Contact Sri Satya Constructions in Bangalore for construction and infrastructure enquiries, project discussions and information about our services.",
  },
  privacyPolicy: {
    path: "/privacy-policy",
    title: "Privacy Policy | Sri Satya Constructions",
    description:
      "Read the privacy policy of Sri Satya Constructions to understand how your personal information is collected, used and protected on this website.",
  },
  termsOfUse: {
    path: "/terms-of-use",
    title: "Terms of Use | Sri Satya Constructions",
    description:
      "Review the terms of use for the Sri Satya Constructions website, including the conditions and guidelines for accessing and using the site.",
  },
} as const;

export const PROJECT_SLUG_SEO: Record<string, SeoEntry> = {
  "foxconn-elephant": {
    title: "Foxconn Elephant Project | Sri Satya Constructions",
    description:
      "Explore the Foxconn Elephant project by Sri Satya Constructions, a Bangalore-based construction company delivering quality project execution.",
  },
  "shriram-songs-of-the-earth": {
    title: "Shriram Songs of the Earth | Sri Satya Constructions",
    description:
      "Discover the Shriram Songs of the Earth project by Sri Satya Constructions, a Bangalore-based company focused on construction and development.",
  },
  "prakruthi-resorts": {
    title: "Prakruthi Resorts Project | Sri Satya Constructions",
    description:
      "Explore the Prakruthi Resorts project by Sri Satya Constructions, a Bangalore-based construction company committed to quality project delivery.",
  },
  "health-family-welfare-department": {
    title: "Health & Family Welfare Project | Sri Satya",
    description:
      "Learn about the Health & Family Welfare Department project by Sri Satya Constructions and its construction and infrastructure work.",
  },
  "university-of-agricultural-and-horticultural-sciences-uahs": {
    title: "UAHS Project | Sri Satya Constructions",
    description:
      "Explore the University of Agricultural and Horticultural Sciences project by Sri Satya Constructions and learn about its project work.",
  },
  "police-residential-quarters": {
    title: "Police Residential Quarters | Sri Satya Constructions",
    description:
      "Discover the Police Residential Quarters project by Sri Satya Constructions and explore its residential construction work in bangalore.",
  },
  "dr-k-shivarama-karantha-layout": {
    title: "Dr. K. Shivarama Karantha Layout | Sri Satya",
    description:
      "Explore the Dr. K. Shivarama Karantha Layout project by Sri Satya Constructions and learn about its infrastructure development work.",
  },
};

export const SERVICE_SLUG_SEO: Record<string, SeoEntry> = {
  "industrial-construction": {
    title: "Industrial Construction | Sri Satya Constructions",
    description:
      "Get industrial construction services in Bangalore from Sri Satya Constructions, with a focus on quality, reliable execution and project delivery.",
  },
  "residential-construction": {
    title: "Residential Construction | Sri Satya Constructions",
    description:
      "Choose Sri Satya Constructions for residential construction in Bangalore, with a focus on quality building, durability and dependable execution.",
  },
  "infrastructure-development": {
    title: "Infrastructure Development | Sri Satya Constructions",
    description:
      "Explore infrastructure development services in Bangalore by Sri Satya Constructions, focused on quality construction and reliable project execution.",
  },
  "building-services-utilities": {
    title: "Building Services & Utilities | Sri Satya Constructions",
    description:
      "Explore building services and utilities in Bangalore by Sri Satya Constructions, supporting efficient and reliable building infrastructure.",
  },
};

export function buildPageMetadata(
  path: string,
  title: string,
  description: string,
): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
  };
}
