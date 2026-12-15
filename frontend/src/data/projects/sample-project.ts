import { img, p, type Project } from "@/shared/constants/ourprojecttypes";

const sampleBanner = "/images/ourprojects/foxconn_banner.png";
const sampleFeature = "/images/ourprojects/foxconn_img.png";

const sampleProject: Omit<Project, "slug"> = {
  title: "SAMPLE test PROJECT",
  subtitle: "A sample project page demonstrating the shared project layout.",
  clientName: "Sample Client",
  location: "Bengaluru",
  services: "Construction",
  heroImage: sampleBanner,
  heroImageAlt: "SAMPLE test PROJECT",
  content: [
    p(
      "This is placeholder project content. Replace it with approved project information before publication.",
    ),
    img(sampleFeature, "Sample construction project"),
  ],
  gallery: [sampleFeature, sampleBanner],
};

export default sampleProject;
