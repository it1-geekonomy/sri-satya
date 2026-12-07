import { cn } from "@/lib/cn";

const ADDRESS =
  "Sri Satya Constructions, 1st Floor, Sridevi Properties, 372, Major Akshay Girish Kumar Rd, Yelahanka Satellite Town, Yelahanka New Town, Bengaluru, Karnataka 560064";

const MAP = {
  title: "Sri Satya Constructions location",
  src: `https://www.google.com/maps?q=${encodeURIComponent(ADDRESS)}&output=embed`,
} as const;

export default function MapSection() {
  return (
    <section aria-label="Our location" className="bg-white pb-[clamp(32px,2.4vw,46px)]">
      <div
        className={cn(
          "mx-auto max-w-[1920px] px-6 sm:px-10",
          "lg:pl-[6.1vw] lg:pr-[6.4vw]",
        )}
      >
        <div
          className={cn(
            "h-[280px] w-full overflow-hidden bg-[#F4F4F2]",
            "sm:h-[340px] lg:aspect-[39/10] lg:h-auto",
          )}
        >
          <iframe
            title={MAP.title}
            src={MAP.src}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            className="block size-full border-0"
          />
        </div>
      </div>
    </section>
  );
}