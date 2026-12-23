import type { Metadata } from "next";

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
