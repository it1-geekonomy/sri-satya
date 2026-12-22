/**
 * Grey placeholder in the shape of a blog card (Figma: Component 57), shown while blogs load.
 * Same border and sections as BlogCard so the swap to the real card does not jump.
 */
export function BlogCardSkeleton() {
  return (
    <div aria-hidden className="flex h-full flex-col border border-[#00000070] bg-[#ffffff] motion-safe:animate-pulse">
      <div className="aspect-13/10 bg-[#ebebeb]" />
      <div className="flex-1 space-y-3 px-5 pt-5 pb-6 lg:px-6 2xl:px-9 2xl:pt-7 2xl:pb-10">
        <div className="mr-16 h-4 bg-[#e0e0e0]" />
        <div className="h-3 bg-[#f0f0f0]" />
        <div className="h-3 bg-[#f0f0f0]" />
        <div className="mr-24 h-3 bg-[#f0f0f0]" />
      </div>
      <div className="border-t border-[#00000070] px-5 pt-3 pb-2">
        <div className="h-3 w-24 bg-[#e0e0e0]" />
      </div>
    </div>
  );
}
