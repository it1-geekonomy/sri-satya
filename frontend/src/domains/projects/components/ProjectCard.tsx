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
  const { slug, title, category, clientName, location, completionStatus, cardImageUrl } = project;

  return (
    <Link
      href={`/our-projects/${slug}`}
      className="group flex h-full w-full min-w-0 flex-col border border-[#00000070] bg-[#ffffff] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6b1720]"
    >
      {/* Card photo, or a grey placeholder while the API does not send an image yet. */}
      <div className="relative aspect-2/1 overflow-hidden bg-[#ebebeb]">
        {cardImageUrl && (
          <Image
            src={cardImageUrl}
            alt=""
            fill
            sizes="(min-width: 768px) 45vw, 100vw"
            className="object-cover object-top transition-transform duration-1000 ease-out group-hover:scale-108 motion-reduce:transition-none"
          />
        )}
        {/* Mobile only: Completion Status on the photo, top-right (same style as the blog card's category tag). */}
        {completionStatus && (
          <Typography variant="caption-3" as="span" className="absolute top-0 right-0 bg-[#772427] px-2 py-3 font-55-roman tracking-[0.04em] text-[#ffffff] md:hidden">
            {completionStatus}
          </Typography>
        )}
      </div>

      {/* Title uses the full card width; only the client/location row shares its line with the button.
          Top part grows (flex-1) so the client/location + button row sits at the bottom of every card. */}
      <div className="flex flex-1 flex-col px-5 pt-6 pb-5 lg:pt-8 lg:pr-6 lg:pl-8 2xl:pt-10 2xl:pb-4 2xl:pl-10">
        <div className="flex-1">
          {/* Category tag on the left, the CMS "Completion Status" on the right (only when filled; from md — on phones it sits on the photo). */}
          {/* One line: on tablets (narrow cards) the status tag has less side padding so it fits next to the category;
              from lg it grows back to the same padding as the category tag. */}
          <div className="flex items-start justify-between gap-2">
            <Typography variant="caption-3" as="span" className="inline-flex bg-[#ebebeb] px-4 py-2.5 font-55-roman tracking-[0.04em] text-[#000000] 2xl:px-10">
              {category}
            </Typography>
            {completionStatus && (
              <Typography variant="caption-3" as="span" className="hidden shrink-0 bg-[#6b1720] px-2 py-2.5 font-55-roman tracking-[0.04em] whitespace-nowrap text-[#ffffff] md:inline-flex lg:px-4 2xl:px-10">
                {completionStatus}
              </Typography>
            )}
          </div>

          {/* text-wrap: fill each line as far as it goes (the variant's text-pretty moves words down early). */}
          <Typography variant="heading-6" as="h3" className="mt-2 font-55-roman uppercase text-wrap text-[#000000]">
            {title}
          </Typography>
        </div>

        <div className="mt-3.5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between md:flex-col md:items-stretch xl:flex-row xl:items-end">
          {/* Always two columns side by side (same in every card); a long name wraps inside its own column. */}
          <dl className="grid min-w-0 flex-1 grid-cols-2 gap-x-8">
            <div className="min-w-0 break-words">
              <Typography variant="caption-1" as="dt" className="font-55-roman text-[#676767]">
                client name:
              </Typography>
              <Typography variant="caption-1" as="dd" className="font-65-medium tracking-[0.06em] text-[#1c1c1c]">
                {clientName ?? "—"}
              </Typography>
            </div>
            <div className="min-w-0 break-words">
              <Typography variant="caption-1" as="dt" className="font-55-roman text-[#676767]">
                location:
              </Typography>
              <Typography variant="caption-1" as="dd" className="font-65-medium tracking-[0.06em] text-[#1c1c1c]">
                {location ?? "—"}
              </Typography>
            </div>
          </dl>

          {/* Same line as client/location (sm, xl+) → right, bottom level with the text. Own line below (phone, md–lg) → left. */}
          <ArrowButton as="span" hoverWith="group" className="shrink-0 self-start sm:self-end md:self-start xl:self-end">
            Read more
          </ArrowButton>
        </div>
      </div>
    </Link>
  );
}
