/** Same horizontal page padding as the footer and CTA sections. */
export const HOME_SERVICES_PAD_X = "px-[clamp(20px,8.036vw_-_34.3px,120px)]";

export type HomeServiceImage = {
  readonly src: string;
  readonly alt: string;
};

export type HomeService = {
  readonly id: string;
  readonly title: string;
  /** Short text shown on the closed row. */
  readonly summary: string;
  /** Longer text shown when the row is open. */
  readonly description: string;
  readonly tags: readonly string[];
  readonly images: readonly [HomeServiceImage, HomeServiceImage];
  readonly cta: { readonly label: string; readonly href: string };
};

export const HOME_SERVICES_CONTENT = {
  label: "Our Services",
  headingLines: ["Engineering Quality.", "Building The Future."],
  description:
    "We Deliver Construction And Infrastructure Projects Through Technical Expertise, Quality Workmanship And Disciplined Execution.",
} as const;

export const HOME_SERVICES_LIST: readonly HomeService[] = [
  {
    id: "industrial-factory-construction",
    title: "Industrial & Factory Construction",
    summary: "Industrial buildings, structural works and associated building services, delivered with a focus on quality, safety and disciplined execution.",
    description:
      "Industrial buildings, structural works and associated building services, delivered with a focus on quality, safety and disciplined execution.",
    tags: ["Industrial Buildings", "Structural Works"],
    images: [
      { src: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797663984325-dhgfb-service-photography.webp",alt: "Steel-framed industrial building under construction" },
      { src:   "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797664459194-gzmpu-rectangle-19-1-.webp", alt: "Engineers reviewing plans on an industrial site" },
    ],
    cta: { label: "Discover More", href: "/services/industrial-construction" },
  },
  {
    id: "residential-multi-storey-construction",
    title: "Residential & Multi-Storey Construction",
    summary: "Residential structures, shell and core civil works, and clubhouse construction.",
    description:
      "Residential structures, shell and core civil works, and clubhouse construction.",
    tags: ["Residential Structures", "Multi-Storey Buildings"],
    images: [
      { src:  "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797664065014-a4jvc-service-photography-1-.webp", alt: "Multi-storey residential building under construction" },
      { src: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797664098691-ea2yj-rectangle-20.webp", alt: "Civil works on a residential site" },
    ],
    cta: { label: "Discover More", href: "/services/residential-construction" },
  },
  {
    id: "site-development-infrastructure",
    title: "Site Development & Infrastructure",
    summary: "Site formation, road construction, cross-drainage, stormwater drainage and rainwater harvesting.",
    description:
      "Site formation, road construction, cross-drainage, stormwater drainage and rainwater harvesting.",
    tags: ["Site Formation", "Roads & Drainage"],
    images: [
      { src: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797664234766-b9r4m-service-photography-2-1-.webp", alt: "Road construction on a development site" },
      { src:"https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797664163812-50vfi-rectangle-21.webp", alt: "Stormwater drainage works" },
    ],
    cta: { label: "Discover More", href: "/services/infrastructure-development" },
  },
  {
    id: "building-services-utilities",
    title: "Building Services & Utilities",
    summary: "Electrical works, water supply, underground drainage (UGD), HVAC and related building services, 11 KV Sub station, External Electrical works, LT/ HT Panels, fire fighting, Public addressing System, Fire alarm System, Medical Gas Pipe Line works, CCTV, Telephone.",
    description:
      "Electrical works, water supply, underground drainage (UGD), HVAC and related building services, 11 KV Sub station, External Electrical works, LT/ HT Panels, fire fighting, Public addressing System, Fire alarm System, Medical Gas Pipe Line works, CCTV, Telephone.",
    tags: ["Electrical Works", "MEP & Utility Systems"],
    images: [
      { src: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797664286242-hav2v-service-photography-4-.webp",alt: "Electrical and utility installation work" },
      { src: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797664346002-0jce3-rectangle-22-1-.webp", alt: "HVAC and water supply services in a building" },
    ],
    cta: { label: "Discover More", href: "/services/building-services-utilities" },
  },
];