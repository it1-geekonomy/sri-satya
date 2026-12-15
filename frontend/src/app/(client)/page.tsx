import CTAsection from "@/shared/components/CTAsection";
import Homebanner from "@/domains/home/components/Homebanner";
import Aboutsection from "@/domains/home/components/aboutsection";
import { OurClients } from "@/domains/about/components/OurClients";
import OurServices from "@/domains/home/components/ourServices";
import OurProcess from "@/domains/home/components/ourProcess";
import OurProjects from "@/domains/home/components/ourProjects";
import { Certifications } from "@/domains/about/components/Certifications";
import OurBlogs from "@/domains/home/components/ourBlogs";
export default function HomePage() {
  return (
     <>
    <Homebanner />
    <Aboutsection />
    <OurClients />
    <OurServices />
    <OurProcess />
    <OurProjects />
    <Certifications />
    <OurBlogs />
    <CTAsection />
    </>
  );
}
  