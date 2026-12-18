import { p, type Project } from "@/shared/constants/ourprojecttypes";

const resortBanner = "/images/ourprojects/banner-resort.png";
const resortCard = "/images/projects/prakruthi-resorts/card.png";
const image1 = "/images/ourprojects/img1.png";
const image2 = "/images/ourprojects/img2.png";
const image3 = "/images/ourprojects/img3.png";
const image4 = "/images/ourprojects/img4.png";
const image5 = "/images/ourprojects/img5.png";
const image6 = "/images/ourprojects/img6.png";

const overviewParagraph1 =
  "The expansion of Windflower Prakruthi Resort combines the construction of 74 new guest rooms with the renovation of 41 existing rooms. The work covers 115 rooms across the resort.";

const overviewParagraph2 =
  "The project also includes a new banquet hall, restaurant and reception area, along with a kitchen and administrative office. Two basement levels provide parking for a combined 164 vehicles.";

const prakruthiResorts: Omit<Project, "slug"> = {
  title: "PRAKRUTHI RESORTS",
  subtitle:
    "Windflower Prakruthi Resort combines 74 new rooms and 41 room renovations with new dining and event facilities and two levels of basement parking.",
  clientName: "Prakruthi Resorts",
  location: "Udupi, Karnataka",
  services: "Public Infrastructure",
  heroImage: resortBanner,
  heroImageAlt: "PRAKRUTHI RESORTS",
  content: [p(overviewParagraph1), p(overviewParagraph2)],
  structuredSections: {
    metaItems: ["Udupi, Karnataka", "Healthcare", "Public Infrastructure", "Completed"],
    overviewParagraphs: [overviewParagraph1, overviewParagraph2],
    architecturalDesign:
      "A covered arrival pavilion leads to a reception deck overlooking the landscaped podium. The restaurant faces the lawn, while pitched roofs and timber-toned screens frame the villa entrances.",
    projectDetails: [
      { label: "New construction", value: "74 guest rooms" },
      { label: "Renovation", value: "41 existing guest rooms" },
      { label: "Events and dining", value: "Banquet hall and restaurant" },
      { label: "Guest arrivals", value: "Reception area" },
      { label: "Resort operations", value: "Kitchen and administrative office" },
      { label: "Basement parking", value: "164 vehicles across Basement 1 and Basement 2" },
    ],
    projectListing:
      "Windflower Prakruthi Resort combines 74 new rooms and 41 room renovations with new dining and event facilities and two levels of basement parking.",
    scopeOfWork:
      "Foundation and substructure works; reinforced concrete structures; basement and stilt-level construction; Mivan formwork and residential tower superstructures; clubhouse structural works; retaining walls; sewage treatment plant civil works; and underground water sump construction.",
    engineeringExecution:
      "The project demonstrates SSC’s capabilities in coordinated multi-tower structural execution, combining conventional construction methods with aluminium formwork technology to support efficient repetitive floor construction, dimensional accuracy and structural consistency.",
    projectInsights: [
      { label: "Concrete", value: "54,249.29 m³" },
      { label: "Reinforcement steel", value: "7,444.18 tonnes" },
      { label: "Formwork", value: "1,84,029.16 m²" },
    ],
    keyHighlights: [
      { value: "₹110.25 Cr", label: "Project value" },
      { value: "3.06 lakh sq. ft.", label: "Built-up area" },
      { value: "250", label: "Beds" },
      { value: "6", label: "Modular OTs" },
    ],
  },
  gallery: [
    resortCard,
    resortBanner,
    image1,
    image2,
    image3,
    image4,
    image5,
    image6,
  ],
  galleryNote: "Reference photos shown for layout only; they do not depict the Udupi hospital.",
  relatedSlugs: [
    "foxconn-elephant-project",
    "sample-project",
    "sample-industrial-facility",
    "sample-commercial-campus",
  ],
};

export default prakruthiResorts;
