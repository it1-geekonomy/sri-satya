import { Typography } from "@/lib/Typography";

export function NotFoundContent() {
  return (
    <section className="flex flex-1 items-center justify-center bg-white px-6 py-24 text-[#202020] md:py-32">
      <div className="w-full max-w-xl text-center">
        <div className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="size-2.5 bg-[#6B1720]" />
          <Typography
            variant="label-2"
            as="span"
            className="font-55-roman tracking-[0.18em] text-[#6B1720] uppercase"
          >
            404
          </Typography>
        </div>

        <Typography variant="heading-1" as="h1" className="mt-4 text-[#202020]">
          Page Not Found
        </Typography>

        <Typography
          variant="body-2"
          as="p"
          className="mx-auto mt-4 max-w-md font-45-light text-[#626260]"
        >
          The page you are looking for may have been moved, renamed, or is no longer available.
        </Typography>
      </div>
    </section>
  );
}
