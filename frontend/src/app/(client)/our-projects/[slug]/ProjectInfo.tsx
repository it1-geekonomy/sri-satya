"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Typography } from "@/lib/Typography";
import { SCROLL } from "@/shared/constants/navbar";
import type { Project } from "@/shared/constants/ourprojecttypes";

function useNavbarVisibility() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = Math.max(window.scrollY, 0);
      const diff = y - lastY;

      if (y < SCROLL.hideAfter) {
        setVisible(true);
        lastY = y;
        return;
      }

      if (Math.abs(diff) < SCROLL.delta) return;

      setVisible(diff <= 0);
      lastY = y;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return visible;
}

export default function ProjectInfo({
  project,
}: {
  project: Project;
}) {
  const navbarVisible = useNavbarVisibility();
  const stickyOffsetClass = navbarVisible
    ? "lg:top-24 xl:top-[109px]"
    : "lg:top-4";

  const details = [
    { label: "Client name", value: project.clientName },
    { label: "Location", value: project.location },
    { label: "Service", value: project.services },
    { label: "Project cost", value: project.projectCost },
  ].filter(({ value }) => value?.trim());

  return (
    <section
      aria-labelledby="project-title"
      className="flex w-full justify-center"
    >
      <div className="grid w-full max-w-[2200px] grid-cols-1 gap-8 px-6 py-10 md:gap-10 md:px-12 md:py-14 lg:grid-cols-[minmax(16rem,1fr)_minmax(0,2.7fr)] lg:gap-12 lg:px-16 xl:px-28 xl:py-16">
        {details.length > 0 && (
          <dl
            className={`grid w-[min(100%,409px)] min-w-0 grid-cols-[minmax(max-content,1fr)_minmax(0,2fr)] content-start gap-x-3 gap-y-6 max-md:justify-self-center md:w-[min(100%,445px)] lg:sticky ${stickyOffsetClass} lg:w-full lg:self-start lg:transition-[top] lg:duration-300 lg:ease-out`}
          >
            {details.map(({ label, value }) => (
              <div
                key={label}
                className="relative col-span-2 grid min-h-5.5 grid-cols-subgrid items-baseline after:pointer-events-none after:absolute after:bottom-0 after:left-0 after:w-[min(100%,409px)] after:border-b-[0.5px] after:border-[#C9C9C9] after:content-['']"
              >
                <Typography
                  variant="text-1"
                  as="dt"
                  className="font-primary tracking-normal whitespace-nowrap text-[#676767]"
                >
                  {label}:
                </Typography>
                <Typography
                  variant="text-1"
                  as="dd"
                  className="min-w-0 font-primary wrap-anywhere tracking-normal min-[1800px]:whitespace-nowrap text-black"
                >
                  {value}
                </Typography>
              </div>
            ))}
          </dl>
        )}
        <div className="flex min-w-0 flex-col gap-6 max-md:text-center lg:col-start-2">
          <header className="flex flex-col">
            <Typography variant="heading-1" as="h1" id="project-title" className="text-black">
              {project.title}
            </Typography>
            <Typography variant="body-2" className="pt-2 capitalize text-black md:pt-3">
              {project.subtitle}
            </Typography>
          </header>
          <div className="flex flex-col gap-4">
            {project.content.map((item, index) => {
              const key = `${project.slug}-content-${index}`;

              if (item.type === "paragraph") {
                return (
                  <Typography
                    key={key}
                    variant="body-3"
                    className="text-justify tracking-[0.04em] capitalize text-[#2C2C2C]"
                  >
                    {item.text}
                  </Typography>
                );
              }

              if (item.type === "image") {
                return (
                  <div
                    key={key}
                    className="relative aspect-14/9 w-full overflow-hidden"
                  >
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="(min-width: 1920px) 1203px, (min-width: 1280px) calc((100vw - 272px) * 0.73), (min-width: 1124px) calc((100vw - 176px) * 0.73), (min-width: 1024px) calc(100vw - 432px), (min-width: 768px) calc(100vw - 96px), calc(100vw - 48px)"
                      className="object-cover object-center"
                    />
                  </div>
                );
              }

              return (
                <Typography
                  key={key}
                  variant={item.level === 2 ? "heading-2" : "heading-3"}
                  as={item.level === 2 ? "h2" : "h3"}
                  className="text-[#2C2C2C]"
                >
                  {item.text}
                </Typography>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
