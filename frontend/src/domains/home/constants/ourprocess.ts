/** Page padding around the framed block (Figma: frame sits ~4.9% in from each side). */
export const HOME_PROCESS_PAD_X = "px-[clamp(16px,4.9vw,94px)]";

export type HomeProcessStep = {
  readonly id: string;
  readonly title: string;
  readonly description: string;
};

export const HOME_PROCESS_CONTENT = {
  label: "Our Process",
  image: {
    src: "https://pub-88ceae84120e4b1b949fe39c82f1cb5f.r2.dev/website/1797663311324-bjfpt-rectangle-24.webp",
    alt: "Two engineers reviewing construction drawings on site",
  },
} as const;

/* Steps 2–4 use dummy descriptions for now — replace with the real content. */
export const HOME_PROCESS_STEPS: readonly HomeProcessStep[] = [
  {
    id: "planning-site-assessment",
    title: "Planning & Site Assessment",
    description:
      "We Begin By Assessing Site Conditions, Understanding Project Requirements And Planning The Construction Activities, Resources And Execution Approach.",
  },
  {
    id: "engineering-project-preparation",
    title: "Engineering & Project Preparation",
    description:
      "We coordinate structural requirements, technical drawings, materials and construction activities to prepare for efficient project execution.",
  },
  {
    id: "construction-execution",
    title: "Construction & Execution",
    description:
      "We carry out construction activities with skilled professionals, modern equipment, and systematic project management, ensuring efficient execution while maintaining safety and quality standards.",
  },
  {
    id: "quality-checks-handover",
    title: "Quality Checks & Project Handover",
    description:
      "Every stage undergoes thorough quality inspections and compliance checks. Upon completion, we conduct final assessments, documentation, and a seamless project handover.",
  },
];