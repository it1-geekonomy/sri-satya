import Image from "next/image";
import Link from "next/link";
import { Typography } from "@/lib/Typography";
import CtaSection from "@/shared/components/CTAsection";
import { Container } from "@/shared/components/container/Container";
import { SectionEyebrow } from "@/shared/components/section-eyebrow/SectionEyebrow";
import { services, type Service, type ServiceSlug } from "../data";

export default function ServiceDetailPage({ slug }: { slug: ServiceSlug }) {
  const service: Service = services[slug];
  const entries = Object.entries<Service>(services);

  return (
    <>
      <article aria-labelledby="service-title" className="bg-white font-55-roman text-[#151211]">
        <Container className="mx-auto max-w-[120rem] pt-[clamp(1.75rem,2.3vw,2.75rem)]">
          <header className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <Typography as="p" variant="label-2" className="flex items-center gap-3 font-55-roman leading-6 tracking-[0.09em] text-[#6b1720]">
                <span aria-hidden="true" className="size-3 bg-current" /> SERVICE
              </Typography>
              <Typography as="h1" id="service-title" variant="display-1" className="mt-5">
                {service.title.map(line => <span className="block" key={line}>{line} </span>)}
              </Typography>
            </div>
            {service.summary && (
              <Typography variant="body-1" className="max-w-[25.625rem] leading-[1.44] text-[#393431] lg:w-1/4">
                {service.summary}
              </Typography>
            )}
          </header>
          <Image
            src={`/images/services/${slug}.webp`}
            alt={service.imageAlt}
            width={3360}
            height={1180}
            preload
            unoptimized
            className="mt-[clamp(1.5rem,2.2vw,2.625rem)] h-auto w-full max-sm:aspect-4/3 max-sm:object-cover"
          />
          <div className="grid gap-12 pt-[clamp(3.5rem,5.73vw,6.875rem)] pb-[clamp(3.5rem,5.84vw,7rem)] lg:grid-cols-[44.05%_46.9%] lg:justify-between">
            <section aria-labelledby="service-overview" className="flex flex-col items-start gap-[clamp(1.125rem,1.36vw,1.625rem)]">
              <SectionEyebrow textCase="uppercase">Overview</SectionEyebrow>
              <Typography as="h2" id="service-overview" variant="heading-3">About the service</Typography>
              {service.overview.map(copy => (
                <Typography key={copy} variant="body-1" className="text-[#393431]">{copy}</Typography>
              ))}
            </section>
            <section aria-labelledby="service-scope" className="flex flex-col gap-6">
              <SectionEyebrow textCase="uppercase">Service scope</SectionEyebrow>
              <Typography as="h2" id="service-scope" variant="heading-3">What’s included</Typography>
              <ol className="divide-y divide-[#d9d1ce] border-y border-[#d9d1ce]">
                {service.scope.map((item, index) => (
                  <li key={item.title} className="flex gap-4 py-[1.1875rem] lg:gap-6">
                    <Typography as="span" variant="label-2" aria-hidden="true" className="w-7 shrink-0 font-55-roman leading-[1.6875rem] tracking-[0.03em] text-[#6b1720] lg:w-11">
                      {String(index + 1).padStart(2, "0")}
                    </Typography>
                    <div>
                      <Typography as="h3" variant="body-1" className="font-55-roman leading-[1.32]">{item.title}</Typography>
                      <Typography variant="body-2" className="mt-[0.1875rem] leading-[1.55] tracking-normal text-[#514944]">{item.description}</Typography>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </Container>
        <section aria-labelledby="related-services" className={`bg-[#f6f3f1] ${slug === "industrial-construction" ? "lg:my-[0.3125rem]" : ""}`}>
          <Container className="mx-auto max-w-[120rem] py-[clamp(3rem,4vw,4.75rem)]">
            <SectionEyebrow textCase="uppercase">Explore more</SectionEyebrow>
            <Typography as="h2" id="related-services" variant="heading-3" className="mt-3">Related services</Typography>
            <div className="mt-9 grid gap-6 md:grid-cols-3">
              {entries.map(([relatedSlug, related], index) => relatedSlug !== slug && (
                <Link key={relatedSlug} href={`/services/${relatedSlug}`} className="border border-[#d9d1ce] bg-white px-[1.625rem] py-6 hover:border-[#6b1720] focus-visible:outline-2 focus-visible:outline-[#6b1720]">
                  <Typography as="span" variant="label-2" className="flex items-center justify-between font-55-roman tracking-[0.06em] text-[#6b1720]">
                    {String(index + 1).padStart(2, "0")} / {String(entries.length).padStart(2, "0")}
                    <Image src="/images/services/explore-arrow.svg" width={29} height={32} alt="" />
                  </Typography>
                  <Typography as="span" variant="heading-5" className="mt-[1.375rem] block tracking-[-0.015em]">
                    {(related.cardTitle ?? related.title).map(line => <span className="block" key={line}>{line} </span>)}
                  </Typography>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      </article>
      <CtaSection />
    </>
  );
}
