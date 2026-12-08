import Link from "next/link";
import { Typography } from "@/lib/Typography";
import { CMS_MODULES } from "../_constants/cms-modules";

export default function AdminDashboardPage() {
  const modules = Object.values(CMS_MODULES);

  return (
    <div className="flex flex-col gap-6">
      <div className="border-b border-[#e5e5e2] pb-5">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2.5 bg-[#6b1720]" />
          <span className="font-55-roman text-xs tracking-[0.18em] text-[#626260] uppercase">
            Overview
          </span>
        </div>
        <Typography variant="heading-4" as="h1" className="mt-1 font-55-roman! text-[#202020]">
          CMS Dashboard
        </Typography>
        <Typography variant="body-2" className="mt-1 font-45-light! text-[#626260]">
          Select a module below to view, create, update, or manage website content.
        </Typography>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((mod) => (
          <div
            key={mod.key}
            className="flex flex-col justify-between gap-4 border border-[#e5e5e2] bg-white p-5 transition-colors hover:border-[#202020]"
          >
            <div>
              <h2 className="font-55-roman text-base text-[#202020]">{mod.title}</h2>
              <p className="mt-1 font-mono text-xs text-[#626260]">/api{mod.endpoint}</p>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <Link
                href={mod.basePath}
                className="border border-[#d6d6d2] px-3 py-1.5 font-55-roman text-xs tracking-[0.04em] text-[#202020] uppercase transition-colors hover:border-[#202020]"
              >
                View all
              </Link>
              <Link
                href={`${mod.basePath}/create`}
                className="bg-[#6b1720] px-3 py-1.5 font-55-roman text-xs tracking-[0.04em] text-white uppercase transition-colors hover:bg-[#531118]"
              >
                + Create
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
