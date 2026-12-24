"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Typography } from "@/lib/Typography";
import { useDetail } from "@/lib/useDetail";
import CtaSection from "@/shared/components/CTAsection";
import { Container } from "@/shared/components/container/Container";
import { DetailStatus } from "@/shared/components/detail-status/DetailStatus";
import { SectionEyebrow } from "@/shared/components/section-eyebrow/SectionEyebrow";
import { CmsRichContent } from "@/shared/components/cms-rich-content/CmsRichContent";
import { getServiceDetail } from "../api";

/**
 * Service detail page content from the CMS (admin → Services).
 * Loads in the browser from /api/services/public/:slug. A slug with no published service → the Not found page.
 */
export default function ServiceDetailPage({ slug }: { slug: string }) {
  const { state, retry } = useDetail(slug, getServiceDetail);

  const title = state.status === "ready" ? state.data.title.join(" ") : null;
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);

  if (state.status === "not-found") notFound();
  if (state.status !== "ready") {
    return (
      <>
        <DetailStatus status={state.status} onRetry={retry} />
        <CtaSection />
      </>
    );
  }

  const service = state.data;
  const related = service.related;

  return (
    <>
      <article aria-labelledby="service-title" className="bg-white font-55-roman text-[#151211]">
        <Container className="mx-auto max-w-[120rem] pt-[clamp(1.75rem,2.3vw,2.75rem)]">
          <header className="flex flex-col justify-between gap-4 text-center md:gap-6 md:text-left lg:flex-row lg:items-end">
            <div>
              <Typography as="p" variant="label-2" className="flex items-center justify-center gap-3 font-55-roman leading-6 tracking-[0.09em] text-[#6b1720] md:justify-start">
                <span aria-hidden="true" className="size-3 bg-current" /> SERVICE
              </Typography>
              <Typography as="h1" id="service-title" variant="display-1" className="mt-3 max-w-[13em] max-md:mx-auto md:mt-5">
                {service.title.map((line, index) => (
                  <span className="block" key={`${line}-${index}`}>{line} </span>
                ))}
              </Typography>
            </div>
            {service.summary && (
              <Typography variant="body-1" className="w-full text-left leading-[1.44] text-[#393431] lg:w-1/4 lg:max-w-[25.625rem]">
                {service.summary}
              </Typography>
            )}
          </header>
          {service.imageUrl && (
            <Image
              src={service.imageUrl}
              alt={service.imageAlt}
              width={3360}
              height={1180}
              preload
              unoptimized
              className="mt-[clamp(1.5rem,2.2vw,2.625rem)] h-auto w-full max-sm:aspect-4/3 max-sm:object-cover"
            />
          )}
          <div className="grid gap-10 pt-10 pb-10 md:gap-12 md:pt-[clamp(3.5rem,5.73vw,6.875rem)] md:pb-[clamp(3.5rem,5.84vw,7rem)] lg:grid-cols-[44.05%_46.9%] lg:justify-between">
            <section aria-labelledby="service-overview" className="flex flex-col items-center gap-4 text-center md:items-start md:gap-[clamp(1.125rem,1.36vw,1.625rem)] md:text-left">
              <SectionEyebrow textCase="uppercase">Overview</SectionEyebrow>
              <Typography as="h2" id="service-overview" variant="heading-3">About the service</Typography>
              {service.contentHtml ? (
                <CmsRichContent html={service.contentHtml} className="w-full text-left text-[#393431]" />
              ) : (
                service.overview.map((copy, index) => (
                  <Typography key={`${index}-${copy.slice(0, 24)}`} variant="body-1" className="w-full text-left text-[#393431]">{copy}</Typography>
                ))
              )}
            </section>
            {service.scope.length > 0 && (
              <section aria-labelledby="service-scope" className="flex flex-col items-center gap-4 text-center md:items-stretch md:gap-6 md:text-left">
                <SectionEyebrow textCase="uppercase">Service scope</SectionEyebrow>
                <Typography as="h2" id="service-scope" variant="heading-3">What’s included</Typography>
                <ol className="w-full divide-y divide-[#d9d1ce] border-y border-[#d9d1ce] text-left">
                  {service.scope.map((item, index) => (
                    <li key={`${item.title}-${index}`} className="flex gap-4 py-[1.1875rem] lg:gap-6">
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
            )}
          </div>
        </Container>
        {related.length > 0 && (
          <section aria-labelledby="related-services" className={`bg-[#f6f3f1] ${slug === "industrial-construction" ? "lg:my-[0.3125rem]" : ""}`}>
            <Container className="mx-auto max-w-[120rem] py-10 md:py-[clamp(3rem,4vw,4.75rem)]">
              <SectionEyebrow textCase="uppercase" className="justify-center md:justify-start">Explore more</SectionEyebrow>
              <Typography as="h2" id="related-services" variant="heading-3" className="mt-2 text-center md:mt-3 md:text-left">Related services</Typography>
              <div className="mt-6 grid gap-4 md:mt-9 md:grid-cols-3 md:gap-6">
                {related.map((item) => (
                  <Link key={item.slug} href={`/services/${encodeURIComponent(item.slug)}`} className="border border-[#d9d1ce] bg-white px-[1.625rem] py-6 hover:border-[#6b1720] focus-visible:outline-2 focus-visible:outline-[#6b1720]">
                    <Typography as="span" variant="label-2" className="flex items-center justify-between font-55-roman tracking-[0.06em] text-[#6b1720]">
                      {String(item.displayOrder).padStart(2, "0")}
                      <Image src="/images/services/explore-arrow.svg" width={29} height={32} alt="" />
                    </Typography>
                    <Typography as="span" variant="heading-5" className="mt-[1.375rem] block tracking-[-0.015em]">
                      {item.titleLines.map((line, lineIndex) => (
                        <span className="block" key={`${line}-${lineIndex}`}>{line} </span>
                      ))}
                    </Typography>
                  </Link>
                ))}
              </div>
            </Container>
          </section>
        )}
      </article>
      <CtaSection />
    </>
  );
}
