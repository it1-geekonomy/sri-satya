import { Typography } from "@/lib/Typography";
import type { ProjectSectionItem } from "@/shared/constants/ourprojecttypes";

export default function ProjectSections({
  sections,
}: {
  sections?: ProjectSectionItem[];
}) {
  if (!sections || sections.length === 0) return null;

  return (
    <section className="flex w-full justify-center bg-white">
      <div className="flex w-full max-w-[2200px] flex-col divide-y divide-[#E5E5E2] px-6 pb-12 md:px-12 lg:px-16 xl:px-28 xl:pb-16">
        {sections.map((section, idx) => (
          <div
            key={`${section.type}-${section.title}-${idx}`}
            className="grid grid-cols-1 gap-6 py-8 md:gap-10 lg:grid-cols-[minmax(16rem,1fr)_minmax(0,2.7fr)] lg:gap-12"
          >
            <Typography
              variant="heading-4"
              as="h2"
              className="font-55-roman! text-[#202020]"
            >
              {section.title}
            </Typography>

            <div className="min-w-0">
              {section.type === "text" && (
                <div className="space-y-4 font-primary text-base leading-relaxed whitespace-pre-line text-[#3A3A38]">
                  {section.content}
                </div>
              )}

              {section.type === "table" && (
                <div className="overflow-hidden border-y border-[#E5E5E2]">
                  {section.rows.map((row, rIdx) => (
                    <div
                      key={`${row.label}-${rIdx}`}
                      className="grid grid-cols-1 gap-1 px-4 py-3 text-sm odd:bg-[#FAF6F4] even:bg-white sm:grid-cols-[220px_1fr] sm:gap-4"
                    >
                      <span className="font-55-roman text-[#202020]">
                        {row.label}
                      </span>
                      <span className="font-primary text-[#3A3A38]">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {section.type === "highlights" && (
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  {section.items.map((item, iIdx) => (
                    <div
                      key={`${item.label}-${iIdx}`}
                      className="border-t-2 border-[#6B1720] bg-[#FAF6F4] p-5"
                    >
                      <p className="font-55-roman text-2xl text-[#6B1720] xl:text-3xl">
                        {item.value}
                      </p>
                      <p className="mt-1.5 font-primary text-xs text-[#676767]">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
