export const HOME_PROJECTS_PAD_X = "px-[clamp(20px,8.036vw_-_34.3px,120px)]";

export const HOME_PROJECTS_CONTENT = {
  ariaLabel: "Our projects",
  label: "Work",
  heading: "Our Projects",
  clientLabel: "Client Name:",
  locationLabel: "Location:",
} as const;

export type HomeProject = {
  id: string;
  category: string;
  title: readonly string[];
  clientName: string;
  location: string;
  image: { src: string; alt: string };
};

export const HOME_PROJECTS: readonly HomeProject[] = [
  {
    id: "foxconn-elephant",
    category: "Industrial Construction",
    title: ["Foxconn", "Elephant Project"],
    clientName: "Foxconn",
    location: "Devanahalli, Bengaluru",
    image: {
      src: "/ourprojects/project1.png",
      alt: "Workers laying out formwork at the Foxconn industrial construction site",
    },
  },
  {
    id: "shiva-rama-karanth-layout",
    category: "Infrastructure Development",
    title: ["Dr. Shiva Rama", "Karanth Layout"],
    clientName: "Dr. Shiva Rama Karanth",
    location: "Avalahalli, Karnataka",
    image: {
      src: "/ourprojects/project2.png",
      alt: "Aerial view of the Dr. Shiva Rama Karanth layout with newly laid roads",
    },
  },
  {
    id: "prakruthi-resorts",
    category: "Industrial Construction",
    title: ["PRAKRUTHI", "RESORTS"],
    clientName: "Prakruthi Resorts",
    location: "Devanahalli, Karnataka",
    image: {
      src: "/ourprojects/project3.png",
      alt: "Prakruthi Resorts construction project",
    },
  },
  {
    id: "foxconn-elephant-2",
    category: "Industrial CONSTRUCTION",
    title: ["FOXCONN ELEPHANT", "PROJECT"],
    clientName: "Foxconn",
    location: "Devanahalli, Bengaluru",
    image: {
      src: "/ourprojects/project4.png",
      alt: "Foxconn Elephant project construction site",
    },
  },
];

export const HOME_PROJECTS_CTA = {
  project: {
    id: "residential-construction",
    category: "Residential Construction",
    title: ["Residential", "Construction"],
    clientName: "Client Name",
    location: "Location",
    image: {
      src: "/ourprojects/project3.png",
      alt: "",
    },
  } satisfies HomeProject,
  description:
    "Explore Our Portfolio Of Industrial, Residential, And Infrastructure Projects, Built With Precision, Quality, And Lasting Value.",
  button: { label: "View All Projects", href: "/our-projects" },
} as const;