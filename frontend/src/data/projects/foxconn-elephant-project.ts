import { img, p, type Project } from "@/shared/constants/ourprojecttypes";

const foxconnBanner = "/images/ourprojects/foxconn_banner.png";
const foxconnFeature = "/images/ourprojects/foxconn_img.png";
const image1 = "/images/ourprojects/img1.png";
const image2 = "/images/ourprojects/img2.png";
const image3 = "/images/ourprojects/img3.png";
const image4 = "/images/ourprojects/img4.png";
const image5 = "/images/ourprojects/img5.png";
const image6 = "/images/ourprojects/img6.png";

const introduction =
  "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since 1966, when designers at Letraset and James Mosley, the librarian at St Bride Printing Library in London, took a 1914 Cicero translation and scrambled it to make dummy text for Letraset's Body Type sheets. It has survived not only many decades, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised thanks to these sheets and more recently with desktop publishing software like Aldus PageMaker and Microsoft Word including versions of Lorem Ipsum.";

const history =
  'Contrary to popular belief, Lorem Ipsum is not simply random text. It has roots in a piece of classical Latin literature from 45 BC, making it over 2000 years old. Richard McClintock, a Latin professor at Hampden-Sydney College in Virginia, looked up one of the more obscure Latin words, consectetur, from a Lorem Ipsum passage, and going through the cites of the word in classical literature, discovered the undoubtable source. Lorem Ipsum comes from sections 1.10.32 and 1.10.33 of "de Finibus Bonorum et Malorum" (The Extremes of Good and Evil) by Cicero, written in 45 BC. This book is a treatise on the theory of ethics, very popular during the Renaissance. The first line of Lorem Ipsum, "Lorem ipsum dolor sit amet..", comes from a line in section 1.10.32.';

const foxconnElephantProject: Omit<Project, "slug"> = {
  title: "FOXCONN ELEPHANT PROJECT",
  subtitle:
    "We deliver construction and infrastructure projects through technical expertise, quality workmanship and disciplined execution.",
  clientName: "Foxconn",
  location: "Devanahalli, Bengaluru",
  services: "Inclusions (ground +2+ roof)",
  projectCost: "108.34 CR",
  heroImage: foxconnBanner,
  heroImageAlt: "FOXCONN ELEPHANT PROJECT",
  content: [
    p(introduction),
    p(history),
    img(foxconnFeature, "Foxconn facility exterior"),
    p(introduction),
    p(history),
    img(foxconnBanner, "Foxconn facility exterior"),
    p(
      'The standard chunk of Lorem Ipsum used since 1966 is reproduced below for those interested. Sections 1.10.32 and 1.10.33 from "de Finibus Bonorum et Malorum" by Cicero are also reproduced in their exact original form, accompanied by English versions from the 1914 translation by H. Rackham.',
    ),
  ],
  // Only these two project photos are available in this checkout.
  gallery: [
    image1,
    image2,
    image3,
    image4,
    image5,
    image6,
    foxconnBanner,
    foxconnFeature,
  ],
  relatedSlugs: ["sample-project", "sample-industrial-facility", "sample-commercial-campus"],
};

export default foxconnElephantProject;
