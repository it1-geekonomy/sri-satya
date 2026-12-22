"use client";

import { useEffect } from "react";
import { Typography } from "@/lib/Typography";
import { Container } from "@/shared/components/container/Container";
import { COMPANY, type LegalKind } from "@/lib/api/legalDocuments";
import { useLegalDocument } from "@/domains/privacypolicy/hooks/useLegalDocument";

const BODY = "font-45-light text-[#000000]";
const LABEL = "font-55-roman text-[#000000]";
const CMS_CONTENT_CLASS = [
  "[&>*+*]:mt-[clamp(12px,1.2vw,20px)]",
  "[&_h2]:mt-[clamp(24px,2.6vw,48px)] [&_h2]:font-55-roman [&_h2]:text-black",
  "[&_h3]:mt-[clamp(16px,1.8vw,28px)] [&_h3]:font-55-roman [&_h3]:text-black",
  "[&_ul]:list-disc [&_ul]:pl-[1.4em] [&_ol]:list-decimal [&_ol]:pl-[1.4em] [&_li+li]:mt-[0.4em] [&_li]:marker:text-[#6B1720]",
  "[&_blockquote]:border-l-2 [&_blockquote]:border-[#6B1720] [&_blockquote]:pl-[1em] [&_blockquote]:italic",
  "[&_a]:text-[#6B1720] [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:no-underline",
  "[&>:first-child]:mt-0",
].join(" ");

function formatLastUpdated(iso?: string) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(date);
}

function useScrollToTop() {
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.hash || (anchor.target && anchor.target !== "_self")) return;
      if (anchor.origin !== window.location.origin) return;

      if (anchor.pathname === window.location.pathname) {
        window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
      }
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
}

type PolicyContentSectionProps = {
  kind: LegalKind;
  fallbackTitle: string;
  emptyMessage: string;
};

export default function PolicyContentSection({ kind, fallbackTitle, emptyMessage }: PolicyContentSectionProps) {
  useScrollToTop();
  const { status, document } = useLegalDocument(kind);

  const title = document?.title || fallbackTitle;
  const lastUpdated = formatLastUpdated(document?.updatedAt);

  return (
    <section aria-label={title} aria-busy={status === "loading"} className="relative isolate overflow-hidden bg-white text-black">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[clamp(280px,32vw,620px)] bg-[radial-gradient(60%_100%_at_50%_0%,rgba(107,23,32,0.10),transparent)]"
      />

      <Container className="pt-[clamp(40px,5vw,100px)] pb-[clamp(48px,7vw,130px)]">
        <header className="flex flex-col items-center text-center">
          <Typography as="h2" variant="heading-1" className="font-55-roman text-[#6B1720] lg:leading-none">
            {title}
          </Typography>

          <Typography as="p" variant="body-2" className={`${LABEL} mt-[clamp(12px,1.4vw,24px)]`}>
            {COMPANY}
          </Typography>
          {lastUpdated && (
            <Typography as="p" variant="body-2" className={`${BODY} mt-[clamp(2px,0.3vw,6px)]`}>
              Last Updated: {lastUpdated}
            </Typography>
          )}

          <span
            aria-hidden="true"
            className="mt-[clamp(16px,2vw,36px)] block h-px w-[clamp(64px,8vw,160px)] bg-[linear-gradient(to_right,transparent,#6B1720,transparent)]"
          />
        </header>
        <div className="relative mx-auto mt-[clamp(28px,4vw,72px)] max-w-[clamp(300px,64vw,1200px)] overflow-hidden rounded-[clamp(16px,2vw,32px)] border border-black/10 bg-white shadow-[0_30px_80px_-24px_rgba(107,23,32,0.28)]">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-[#6B1720]" />

          {status === "loading" ? (
            <div
              aria-hidden="true"
              className="flex flex-col gap-[clamp(10px,1.2vw,20px)] px-[clamp(20px,6.5vw,124px)] py-[clamp(32px,5.5vw,104px)]"
            >
              {["w-full", "w-[92%]", "w-[96%]", "w-[70%]", "w-full", "w-[84%]"].map((width, index) => (
                <span key={index} className={`block h-[clamp(12px,1vw,16px)] ${width} animate-pulse rounded bg-black/10 motion-reduce:animate-none`} />
              ))}
            </div>
          ) : document ? (
            <div className="px-[clamp(20px,6.5vw,124px)] py-[clamp(32px,5.5vw,104px)] text-left">
              <Typography as="div" variant="body-2" className={BODY}>
                <div className={CMS_CONTENT_CLASS} dangerouslySetInnerHTML={{ __html: document.html }} />
              </Typography>
            </div>
          ) : (
            <div className="px-[clamp(20px,6.5vw,124px)] py-[clamp(48px,8vw,140px)] text-center">
              <Typography as="p" variant="body-2" className={BODY}>
                {emptyMessage}
              </Typography>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}