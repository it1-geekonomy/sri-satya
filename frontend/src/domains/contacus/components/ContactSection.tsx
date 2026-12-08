import { cn } from "@/lib/cn";
import { CONTACT_CONTENT } from "@/domains/contacus/constants/contact";
import ContactInfo from "./ContactInfo";
import ContactForm from "./ContactForm";

export default function ContactSection() {
  return (
    <section
      aria-label={CONTACT_CONTENT.sectionLabel}
      className="bg-white py-[clamp(32px,2.4vw,46px)]"
    >
      <div
        className={cn(
          "mx-auto grid max-w-[1920px] items-start gap-12 px-6 sm:px-10",
          "lg:grid-cols-[650fr_810fr] lg:gap-x-[11.09vw] lg:pl-[6.1vw] lg:pr-[6.4vw]",
        )}
      >
        <ContactInfo />
        <ContactForm />
      </div>
    </section>
  );
}