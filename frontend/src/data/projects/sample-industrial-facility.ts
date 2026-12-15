import { img, p, type Project } from "@/shared/constants/ourprojecttypes";

const foxconnBanner = "/images/ourprojects/foxconn_banner.png";
const foxconnFeature = "/images/ourprojects/foxconn_img.png";

const sampleIndustrialFacility: Omit<Project, "slug"> = {
  title: "SAMPLE INDUSTRIAL FACILITY",
  subtitle: "A demonstration project for the shared project detail layout.",
  clientName: "Sample Industrial Client",
  location: "Bengaluru",
  services: "Industrial construction",
  heroImage: foxconnBanner,
  heroImageAlt: "SAMPLE INDUSTRIAL FACILITY",
  content: [
    p(
      "This sample project demonstrates how a different title, client and scope appear within the same layout. Replace this content with approved project information before publication.",
    ),
    img(foxconnFeature, "Sample industrial facility exterior"),
    p(
      "The demonstration scope includes site preparation, structural construction and coordinated project delivery. The photographs are placeholders from the Foxconn project.",
    ),
  ],
  gallery: [foxconnFeature, foxconnBanner],
};

export default sampleIndustrialFacility;
