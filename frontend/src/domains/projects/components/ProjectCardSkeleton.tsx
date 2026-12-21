/**
 * Grey placeholder in the shape of a project card (Figma: Component 20), shown while projects load.
 * Same border and sections as ProjectCard so the swap to the real card does not jump.
 */
export function ProjectCardSkeleton() {
  return (
    <div aria-hidden className="flex h-full flex-col border border-[#00000070] bg-[#ffffff] motion-safe:animate-pulse">
      <div className="aspect-2/1 bg-[#ebebeb]" />
      <div className="flex flex-1 flex-col px-5 pt-6 pb-5 lg:pt-8 lg:pr-6 lg:pl-8 2xl:pt-10 2xl:pb-4 2xl:pl-10">
        <div className="flex-1 space-y-3">
          <div className="h-8 w-40 bg-[#f0f0f0]" />
          <div className="mr-16 h-5 bg-[#e0e0e0]" />
        </div>
        <div className="mt-3.5 flex items-end justify-between gap-5">
          <div className="grid flex-1 grid-cols-2 gap-x-8">
            <div className="space-y-2">
              <div className="h-3 w-20 bg-[#f0f0f0]" />
              <div className="h-3 w-24 bg-[#e0e0e0]" />
            </div>
            <div className="space-y-2">
              <div className="h-3 w-16 bg-[#f0f0f0]" />
              <div className="h-3 w-24 bg-[#e0e0e0]" />
            </div>
          </div>
          <div className="h-11 w-36 shrink-0 bg-[#f0f0f0]" />
        </div>
      </div>
    </div>
  );
}
