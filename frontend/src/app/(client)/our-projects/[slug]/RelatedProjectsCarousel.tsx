"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { PageMeta } from "@/lib/api";
import type { Project } from "@/shared/constants/ourprojecttypes";
import { getRelatedProjectsPage } from "@/domains/projects/api";
import { ProjectCard } from "@/domains/projects/components/ProjectCard";
import SwipeCarousel from "@/shared/components/carousel-pagination/SwipeCarousel";

function getResponsiveLimit() {
  return window.matchMedia("(max-width: 767px)").matches ? 1 : 2;
}

function subscribeToBreakpoint(onChange: () => void) {
  const media = window.matchMedia("(max-width: 767px)");
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function buildInitialPages(initialProjects: Project[], initialMeta: PageMeta): Record<string, Project[]> {
  const seeded: Record<string, Project[]> = {
    [`${initialMeta.limit}:${initialMeta.page}`]: initialProjects,
  };
  if (initialMeta.limit > 1 && initialMeta.page === 1) {
    initialProjects.forEach((project, index) => {
      seeded[`1:${index + 1}`] = [project];
    });
  }
  return seeded;
}

export default function RelatedProjectsCarousel({
  slug,
  initialProjects,
  initialMeta,
}: {
  slug: string;
  initialProjects: Project[];
  initialMeta: PageMeta;
}) {
  const limit = useSyncExternalStore(subscribeToBreakpoint, getResponsiveLimit, () => initialMeta.limit);
  const [activePage, setActivePage] = useState(initialMeta.page);
  const [total, setTotal] = useState(initialMeta.total);
  const [pagesByKey, setPagesByKey] = useState<Record<string, Project[]>>(() =>
    buildInitialPages(initialProjects, initialMeta),
  );
  const [attempt, setAttempt] = useState(0);
  const [failedKey, setFailedKey] = useState<string | null>(null);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(activePage, totalPages);
  const cacheKey = `${limit}:${currentPage}`;
  const requestKey = `${cacheKey}:${attempt}`;
  const isLoaded = Boolean(pagesByKey[cacheKey]);

  const fetchPage = useCallback(
    (pageNum: number, retryAttempt = 0) => {
      const key = `${limit}:${pageNum}`;
      if (pagesByKey[key]) return;
      getRelatedProjectsPage(slug, pageNum, limit).then((next) => {
        if (next) {
          setFailedKey(null);
          setTotal((prev) => Math.max(prev, next.meta.total));
          setPagesByKey((prev) => ({ ...prev, [`${limit}:${next.meta.page}`]: next.projects }));
        } else {
          setFailedKey(`${key}:${retryAttempt}`);
        }
      });
    },
    [slug, limit, pagesByKey],
  );

  useEffect(() => {
    if (isLoaded) return;
    let active = true;
    getRelatedProjectsPage(slug, currentPage, limit).then((next) => {
      if (!active) return;
      if (next) {
        setFailedKey(null);
        setTotal((prev) => Math.max(prev, next.meta.total));
        setPagesByKey((prev) => ({ ...prev, [`${limit}:${next.meta.page}`]: next.projects }));
      } else {
        setFailedKey(requestKey);
      }
    });
    return () => {
      active = false;
    };
  }, [slug, currentPage, limit, isLoaded, requestKey]);

  return (
    <SwipeCarousel
      key={limit}
      ariaLabel="Similar projects"
      paginationLabel="Similar projects pagination"
      itemLabel="similar projects"
      scrollIntoViewId="similar-projects"
      className="pt-3 flex min-w-0 flex-col text-[#171717] md:pt-5 lg:pt-10"
      trackClassName="gap-7"
      paginationClassName="mt-[clamp(24px,2.4vw,40px)]"
      initialPage={currentPage - 1}
      initialPageCount={totalPages}
      onPageChange={(index) => setActivePage(index + 1)}
      onSwipeIntent={(delta) => {
        const targetPage = currentPage + delta;
        if (targetPage >= 1 && targetPage <= totalPages) {
          fetchPage(targetPage, attempt);
        }
      }}
    >
      {Array.from({ length: totalPages }, (_, index) => {
        const pageNum = index + 1;
        const pageCacheKey = `${limit}:${pageNum}`;
        const items = pagesByKey[pageCacheKey];
        const hasError = !items && failedKey === `${pageCacheKey}:${attempt}`;

        return (
          <div key={pageNum} className="w-full min-w-0 shrink-0">
            {items ? (
              <ul className="grid grid-cols-1 gap-7 md:grid-cols-2">
                {items.map((project) => (
                  <li key={project.slug} className="min-w-0">
                    <ProjectCard
                      project={{
                        slug: project.slug,
                        title: project.title,
                        category: project.services ?? "Construction",
                        clientName: project.clientName,
                        location: project.location,
                        cardImageUrl: project.cardImageUrl || project.heroImage || null,
                      }}
                    />
                  </li>
                ))}
              </ul>
            ) : hasError ? (
              <div className="flex min-h-[260px] items-center justify-center border border-[#EAEAEA]">
                <button
                  type="button"
                  className="underline"
                  onClick={() => setAttempt((prev) => prev + 1)}
                >
                  Retry loading projects
                </button>
              </div>
            ) : (
              <ul aria-busy="true" className="grid grid-cols-1 gap-7 md:grid-cols-2">
                {Array.from({ length: limit }, (_, slotIndex) => (
                  <li key={slotIndex} className="flex flex-col border border-[#DCDCDC] bg-white">
                    <div className="aspect-16/10 w-full animate-pulse bg-[#F2F2F2]" />
                    <div className="flex flex-col gap-4 p-5">
                      <div className="h-6 w-32 animate-pulse bg-[#F2F2F2]" />
                      <div className="h-7 w-2/3 animate-pulse bg-[#F2F2F2]" />
                      <div className="mt-2 h-10 w-full animate-pulse bg-[#F2F2F2]" />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </SwipeCarousel>
  );
}
