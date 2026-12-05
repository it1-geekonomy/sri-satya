import Image from "next/image";
import Link from "next/link";
import { Typography } from "@/lib/Typography";
import { ArrowButton } from "@/shared/components/arrow-button/ArrowButton";
import type { ProjectSummary } from "../types";

type ProjectCardProps = {
  project: ProjectSummary;
};

/**
 * Figma: Our Projects → project card (Component 20, 821 × 593).
 * The whole card is the link. Hovering the card turns "Read more" red (Figma hover variant: #6b1720, white text, no border).
 */
export function ProjectCard({ project }: ProjectCardProps) {
  const { slug, title, category, clientName, location, cardImageUrl } = project;

  return (
    <Link
      href={`/our-projects/${slug}`}
      className="group flex h-full flex-col border border-[#00000070] bg-[#ffffff] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1720]"
    >
      <div className="relative aspect-2/1 overflow-hidden">
        <Image
          src={cardImageUrl}
          alt=""
          fill
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="object-cover transition-transform duration-1000 ease-out group-hover:scale-108 motion-reduce:transition-none"
        />
      </div>

      <div className="flex flex-1 flex-col items-start gap-5 px-5 pt-6 pb-5 sm:flex-row sm:items-end sm:justify-between lg:flex-col lg:items-start xl:flex-row xl:items-end lg:pt-8 lg:pr-6 lg:pl-8 2xl:pt-10 2xl:pb-4 2xl:pl-10">
        <div className="min-w-0 flex-1 self-stretch sm:self-auto lg:self-stretch xl:self-auto">
          <Typography variant="caption-3" as="span" className="inline-flex bg-[#ebebeb] px-4 py-2.5 font-55-roman tracking-[0.04em] text-[#000000] 2xl:px-10">
            {category}
          </Typography>

          <Typography variant="heading-6" as="h3" className="mt-2 font-55-roman uppercase text-[#000000]">
            {title}
          </Typography>

          {/* Side by side when there is room; location moves under client name on very narrow screens. */}
          <dl className="mt-3.5 flex flex-wrap gap-x-8 gap-y-3">
            <div>
              <Typography variant="caption-1" as="dt" className="font-55-roman text-[#676767]">
                client name:
              </Typography>
              <Typography variant="caption-1" as="dd" className="font-65-medium tracking-[0.06em] text-[#1c1c1c]">
                {clientName}
              </Typography>
            </div>
            <div className="min-w-0">
              <Typography variant="caption-1" as="dt" className="font-55-roman text-[#676767]">
                location:
              </Typography>
              <Typography variant="caption-1" as="dd" className="font-65-medium tracking-[0.06em] text-[#1c1c1c]">
                {location}
              </Typography>
            </div>
          </dl>
        </div>

        <ArrowButton as="span" hoverWith="group" className="xl:mb-2">
          Read more
        </ArrowButton>
      </div>
    </Link>
  );
}
