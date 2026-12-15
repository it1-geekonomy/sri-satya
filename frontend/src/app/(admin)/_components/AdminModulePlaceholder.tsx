import { Typography } from "@/lib/Typography";

type AdminModulePlaceholderProps = {
  title: string;
  endpoint: string;
  description: string;
};

export function AdminModulePlaceholder({
  title,
  endpoint,
  description,
}: AdminModulePlaceholderProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="size-2.5 bg-[#6b1720]" />
        <span className="font-55-roman text-xs tracking-[0.18em] text-[#626260] uppercase">
          CMS Module
        </span>
      </div>

      <Typography variant="heading-4" as="h1" className="font-55-roman! text-[#202020]">
        {title}
      </Typography>

      <Typography variant="body-2" className="max-w-2xl font-45-light! text-[#626260]">
        {description}
      </Typography>

      <p className="mt-2 inline-flex w-fit items-center border border-[#e5e5e2] bg-[#fafaf9] px-3 py-1.5 font-mono text-xs text-[#3a3a38]">
        API: {endpoint}
      </p>
    </div>
  );
}
