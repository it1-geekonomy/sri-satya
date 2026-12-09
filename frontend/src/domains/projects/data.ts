import type { ProjectSummary } from "./types";

/**
 * Static content for the Our Projects listing (Figma "Final UI" → Our Projects).
 * Temporary — will be replaced by GET /api/projects/public.
 * Card photos live in /public/images/projects/<slug>/card.png (inner-page images go in the same folder).
 */
const card = (slug: string) => `/images/projects/${slug}/card.png`;

export const PROJECTS_BANNER = {
  title: "Our Projects",
  image: "/images/banners/our-projects.png",
  mobileImage: "/images/banners/our-projects-mobile.png",
} as const;

export const PROJECTS_SECTION = {
  eyebrow: "work",
} as const;

export const PROJECTS: ProjectSummary[] = [
  {
    slug: "foxconn-elephant-project",
    title: "Foxconn Elephant Project",
    category: "Industrial Construction",
    clientName: "Foxconn",
    location: "Devanahalli, Bengaluru",
    cardImageUrl: card("foxconn-elephant-project"),
  },
  {
    slug: "dr-shiva-rama-karanth-layout",
    title: "Dr. Shiva Rama Karanth Layout",
    category: "Infrastructure Development",
    clientName: "Dr. Shiva Rama Karanth",
    location: "Avalahalli, Bengaluru",
    cardImageUrl: card("dr-shiva-rama-karanth-layout"),
  },
  {
    slug: "prakruthi-resorts",
    title: "Prakruthi Resorts",
    category: "Industrial Construction",
    clientName: "Prakruthi Resorts",
    location: "Devanahalli, Karnataka",
    cardImageUrl: card("prakruthi-resorts"),
  },
  {
    slug: "shriram-songs-of-the-earth",
    title: "Shriram Properties- ‘Songs of the Earth’",
    category: "Residential Construction",
    clientName: "Shriram Properties",
    location: "Anekal, Bengaluru",
    cardImageUrl: card("shriram-songs-of-the-earth"),
  },
  {
    // Figma repeats "Foxconn Elephant Project" here with a different photo.
    slug: "foxconn-elephant-project-2",
    title: "Foxconn Elephant Project",
    category: "Industrial Construction",
    clientName: "Foxconn",
    location: "Devanahalli, Bengaluru",
    cardImageUrl: card("foxconn-elephant-project-2"),
  },
  {
    slug: "health-family-welfare-department",
    title: "Health & Family Welfare Department",
    category: "Infrastructure Development",
    clientName: "Government",
    location: "Udupi, Karnataka",
    cardImageUrl: card("health-family-welfare-department"),
  },
  {
    slug: "police-constable-quarters",
    title: "Police Constable Quarters",
    category: "Residential Construction",
    clientName: "Government",
    location: "DAR Davanagere",
    cardImageUrl: card("police-constable-quarters"),
  },
  {
    slug: "university-of-agricultural",
    title: "University of Agricultural",
    category: "Infrastructure Development",
    clientName: "Government",
    location: "Iruvakki Village, Shimoga District, Karnataka",
    cardImageUrl: card("university-of-agricultural"),
  },
];
