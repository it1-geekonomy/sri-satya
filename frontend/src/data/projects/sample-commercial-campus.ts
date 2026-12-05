import { img, p, type Project } from "@/shared/constants/ourprojecttypes";

const foxconnBanner = "/images/ourprojects/foxconn_banner.png";
const foxconnFeature = "/images/ourprojects/foxconn_img.png";

const sampleCommercialCampus: Omit<Project, "slug"> = {
  title: "SAMPLE COMMERCIAL CAMPUS",
  subtitle: "A second demonstration project for the shared project detail layout.",
  clientName: "Sample Commercial Client",
  location: "Bengaluru",
  services: "Commercial construction",
  heroImage: foxconnBanner,
  heroImageAlt: "SAMPLE COMMERCIAL CAMPUS",
  content: [
    p(
      "This sample demonstrates how different project content appears within the shared layout. Replace it with approved project information before publication.",
    ),
    p(
      "Add further introduction paragraphs to this array without changing any components.",
    ),
    img(foxconnFeature, "Sample commercial campus exterior"),
    p(
      "Replace this demonstration copy and the reused Foxconn photographs with the commercial campus details when they are available.",
    ),
  ],
  gallery: [foxconnFeature, foxconnBanner],
  relatedSlugs: ["sample-project"],
};

export default sampleCommercialCampus;
