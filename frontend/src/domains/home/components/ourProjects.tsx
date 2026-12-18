import Image from "next/image";
import Link from "next/link";
import { Typography } from "@/lib/Typography";
import {
  HOME_PROJECTS,
  HOME_PROJECTS_CONTENT,
  HOME_PROJECTS_CTA,
  HOME_PROJECTS_PAD_X,
  type HomeProject,
} from "@/domains/home/constants/ourprojects";

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 12h16M14 6l6 6-6 6" />
    </svg>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <Typography as="p" variant="body" className="font-55-roman text-[#676767] uppercase">
        {label}
      </Typography>
      <Typography as="p" variant="body" className="mt-[clamp(2px,0.3vw,6px)] font-55-roman text-[#1C1C1C] uppercase font-medium">
        {value}
      </Typography>
    </div>
  );
}

/** Inside of one card (see LAYOUT at the top of the file). */
function ProjectCardContent({
  project,
  showReadMore = true,
}: {
  project: HomeProject;
  showReadMore?: boolean;
}) {
  return (
    <div className="flex h-full flex-col md:grid md:grid-cols-[0.8fr_1fr] lg:grid-cols-[0.6fr_1fr]">
      {/* Image: centered in the right column, slightly smaller than the column */}
      <div className="relative order-1 min-h-[160px] flex-1 md:order-2 md:min-h-0">
        <div className="absolute inset-0 flex items-center justify-center p-[clamp(12px,2.4vw,48px)]">
          <div className="relative aspect-[4/3] max-h-full w-full max-w-[100%] md:max-w-[95%] lg:max-w-[92%]">
            <Image
              src={project.image.src}
              alt={project.image.alt}
              fill
              sizes="(min-width: 1024px) 45vw, (min-width: 768px) 55vw, 90vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="order-2 flex shrink-0 flex-col gap-[clamp(20px,3vw,40px)] p-[clamp(16px,2.4vw,48px)] pt-0 md:order-1 md:justify-between md:border-r md:border-black md:pt-[clamp(16px,2.4vw,48px)]">
        <div className="flex flex-col items-start gap-[clamp(12px,1.6vw,32px)]">
          <Typography
            as="p"
            variant="body"
            className="bg-[#EBEBEB] px-[clamp(8px,0.9vw,16px)] py-[clamp(6px,0.6vw,10px)] font-55-roman text-black uppercase"
          >
            {project.category}
          </Typography>

          <Typography as="h3" variant="heading-4" className="font-55-roman text-black uppercase">
            {project.title.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </Typography>
        </div>

        <div className="flex flex-col gap-[clamp(16px,2vw,32px)]">
          <div className="flex flex-wrap gap-x-[clamp(24px,4vw,72px)] gap-y-3">
            <Meta label={HOME_PROJECTS_CONTENT.clientLabel} value={project.clientName} />
            <Meta label={HOME_PROJECTS_CONTENT.locationLabel} value={project.location} />
          </div>

          {showReadMore && (
            <Typography
              as={Link}
              variant="body-4"
              href={project.href}
              className="group inline-flex w-fit items-center gap-[clamp(6px,0.6vw,10px)] border border-[#000000] bg-transparent px-[clamp(10px,1vw,16px)] py-[clamp(6px,0.6vw,10px)] font-55-roman text-[#000000] uppercase transition-colors duration-200 hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
            >
              Read more
              <ArrowIcon className="size-[clamp(12px,1vw,18px)] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />
            </Typography>
          )}
        </div>
      </div>
    </div>
  );
}

const CARD_BASE =
  "sticky top-[var(--projects-top)] h-[min(calc(100svh_-_var(--projects-top)_-_24px),620px)] overflow-hidden bg-white " +
  "md:h-auto md:max-h-[calc(100svh_-_var(--projects-top)_-_16px)] " +
  "lg:aspect-[1180/500] " +
  "[@media(max-height:500px)]:static [@media(max-height:500px)]:h-auto";
function ProjectCard({ project }: { project: HomeProject }) {
  return (
    <article className={`${CARD_BASE} border border-black`}>
      <ProjectCardContent project={project} />
    </article>
  );
}

/** Last card: same layout and size, blurred and without a border, with a short text and a button on top. */
function CtaCard() {
  const { project, description, button } = HOME_PROJECTS_CTA;

  return (
    <article className={CARD_BASE}>
      <div aria-hidden="true" inert className="h-full scale-[1.02] blur-[clamp(6px,0.7vw,12px)] select-none">
        <ProjectCardContent project={project} showReadMore={false} />
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-[clamp(16px,2vw,32px)] bg-black/25 px-[clamp(20px,4vw,48px)] text-center">
        <Typography as="p" variant="body-2" className="max-w-[32em] font-45-light text-white tracking-[1.1]">
          {description}
        </Typography>

        <Typography
          as={Link}
          variant="body"
          href={button.href}
          className="group inline-flex h-[clamp(40px,3.3vw,63px)] items-center gap-[clamp(8px,0.8vw,16px)] bg-white px-[clamp(16px,1.4vw,28px)] font-55-roman text-black transition-colors duration-200 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          {button.label}
          <ArrowIcon className="size-[clamp(16px,1.2vw,24px)] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none" />
        </Typography>
      </div>
    </article>
  );
}

export default function HomeOurProjects() {
  return (
    <section
      aria-label={HOME_PROJECTS_CONTENT.ariaLabel}
      className={`bg-white ${HOME_PROJECTS_PAD_X} pt-[clamp(48px,7vw,136px)] pb-0 [--projects-nav:0px] [--projects-top:calc(var(--projects-nav)_+_clamp(16px,2vw,32px))]`}
    >
      {/* Heading: animated by PageTransition (label from the left, heading from the right) */}
      <div className="mb-[clamp(24px,3.5vw,64px)] flex flex-col gap-[clamp(12px,2vw,24px)] md:flex-row md:items-start md:justify-between">
        <div className="flex items-center gap-[clamp(8px,0.6vw,12px)] max-sm:justify-center">
          <span aria-hidden="true" className="block size-[clamp(8px,0.6vw,12px)] bg-[#6B1720]" />
          <Typography as="p" variant="body" className="font-55-roman text-black uppercase tracking-[0.2em]">
            {HOME_PROJECTS_CONTENT.label}
          </Typography>
        </div>

        <Typography as="h2" variant="heading-1" className="font-55-roman text-black uppercase max-sm:text-center">
          {HOME_PROJECTS_CONTENT.heading}
        </Typography>
      </div>

      {/* Card stack: data-no-anim keeps PageTransition away, so the sticky cards stay untouched */}
      <div data-no-anim className="flex flex-col gap-[clamp(24px,4vw,64px)]">
        {HOME_PROJECTS.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
        <CtaCard />
      </div>
    </section>
  );
}