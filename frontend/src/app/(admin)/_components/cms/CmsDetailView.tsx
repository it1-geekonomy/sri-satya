"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Typography } from "@/lib/Typography";
import { getStoredToken } from "../../_lib/auth";
import { cmsDelete, cmsGetById, type CmsRecord } from "../../_lib/cms-api";
import { CMS_MODULES, type CmsModuleKey } from "../../_constants/cms-modules";
import { CmsStatusBadge, formatCmsDate } from "./CmsStatusBadge";

const IMAGE_KEYS = [
  "bannerImageUrl",
  "contentImageUrl",
  "cardImageUrl",
  "imageUrl",
  "certificateImageUrl",
  "logoUrl",
  "teamImageUrl",
  "photoUrl",
];

const HIDDEN_DETAIL_KEYS = new Set([
  "id",
  "deletedAt",
  "passwordHash",
  ...IMAGE_KEYS,
  "galleryImages",
]);

const RICH_TEXT_KEYS = new Set([
  "content",
  "contentBeforeImage",
  "contentAfterImage",
]);

function sanitizeBasicHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/javascript:/gi, "");
}

const FIELD_LABEL_OVERRIDES: Record<string, string> = {
  createdAt: "Created On",
  updatedAt: "Last Updated",
};

function formatFieldLabel(key: string): string {
  if (FIELD_LABEL_OVERRIDES[key]) return FIELD_LABEL_OVERRIDES[key];
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase());
}

export function CmsDetailView({
  moduleKey,
  id,
}: {
  moduleKey: CmsModuleKey;
  id: string;
}) {
  const config = CMS_MODULES[moduleKey];
  const router = useRouter();

  const [record, setRecord] = useState<CmsRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const token = getStoredToken();
    if (!token) return;

    cmsGetById(config.endpoint, id, token)
      .then((data) => {
        if (cancelled) return;
        setRecord(data);
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load record.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [config.endpoint, id]);

  const handleDelete = async () => {
    const token = getStoredToken();
    if (!token) return;
    if (!window.confirm(`Delete this ${config.singularTitle.toLowerCase()}?`)) return;

    setDeleting(true);
    try {
      await cmsDelete(config.endpoint, id, token);
      router.replace(config.basePath);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete record.");
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <p className="py-10 font-45-light text-sm text-[#626260]">
        Loading {config.singularTitle.toLowerCase()}...
      </p>
    );
  }

  if (error || !record) {
    return (
      <div className="space-y-4">
        <div
          role="alert"
          className="border-l-2 border-[#6b1720] bg-[#fef8f5] px-4 py-3 font-45-light text-sm text-[#6b1720]"
        >
          {error ?? "Record not found."}
        </div>
        <Link
          href={config.basePath}
          className="inline-flex h-10 items-center border border-[#d6d6d2] px-4 font-55-roman text-xs text-[#202020] uppercase"
        >
          Back to {config.title}
        </Link>
      </div>
    );
  }

  const images = IMAGE_KEYS.map((key) => ({
    key,
    url: typeof record[key] === "string" ? (record[key] as string) : "",
  })).filter((item) => item.url);

  const gallery = Array.isArray(record.galleryImages)
    ? record.galleryImages.filter((item): item is string => typeof item === "string")
    : [];

  const entries = Object.entries(record).filter(
    ([key]) => !HIDDEN_DETAIL_KEYS.has(key),
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#e5e5e2] pb-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 bg-[#6b1720]" />
            <span className="font-55-roman text-xs tracking-[0.18em] text-[#626260] uppercase">
              {config.title}
            </span>
          </div>
          <Typography variant="heading-4" as="h1" className="mt-1 font-55-roman! text-[#202020]">
            {config.singularTitle} Details
          </Typography>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={config.basePath}
            className="inline-flex h-10 items-center border border-[#d6d6d2] px-4 font-55-roman text-xs tracking-[0.06em] text-[#202020] uppercase transition-colors hover:border-[#202020]"
          >
            Back
          </Link>
          <Link
            href={`${config.basePath}/${id}/edit`}
            className="inline-flex h-10 items-center bg-[#202020] px-4 font-55-roman text-xs tracking-[0.06em] text-white uppercase transition-colors hover:bg-[#3a3a38]"
          >
            Edit
          </Link>
          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="inline-flex h-10 cursor-pointer items-center border border-[#6b1720] px-4 font-55-roman text-xs tracking-[0.06em] text-[#6b1720] uppercase transition-colors hover:bg-[#6b1720] hover:text-white disabled:opacity-50"
          >
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>

      {/* Media previews */}
      {(images.length > 0 || gallery.length > 0) && (
        <div className="border border-[#e5e5e2] bg-white p-6">
          <p className="font-55-roman text-xs tracking-[0.12em] text-[#626260] uppercase">
            Media
          </p>
          <div className="mt-4 flex flex-wrap gap-6">
            {images.map(({ key, url }) => (
              <div key={key} className="space-y-1.5">
                <p className="font-55-roman text-xs text-[#626260]">
                  {formatFieldLabel(key)}
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={formatFieldLabel(key)}
                  className="max-h-48 w-auto border border-[#e5e5e2] bg-[#fafaf9] object-contain"
                />
              </div>
            ))}
          </div>

          {gallery.length > 0 && (
            <div className="mt-6">
              <p className="font-55-roman text-xs text-[#626260]">Gallery Images</p>
              <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {gallery.map((url) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={url}
                    src={url}
                    alt="Project gallery item"
                    className="h-28 w-full border border-[#e5e5e2] object-cover"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Field table */}
      <dl className="divide-y divide-[#efefeb] border border-[#e5e5e2] bg-white">
        {entries.map(([key, value]) => {
          const isDate = key === "createdAt" || key === "updatedAt" || key === "blogDate";
          return (
            <div
              key={key}
              className="grid grid-cols-1 gap-2 px-6 py-4 sm:grid-cols-[220px_1fr]"
            >
              <dt className="font-55-roman text-xs tracking-[0.06em] text-[#626260] uppercase">
                {formatFieldLabel(key)}
              </dt>
              <dd className="font-45-light text-sm break-words whitespace-pre-wrap text-[#202020]">
                {key === "status" ? (
                  <CmsStatusBadge status={value} />
                ) : isDate ? (
                  formatCmsDate(value)
                ) : RICH_TEXT_KEYS.has(key) && typeof value === "string" && value ? (
                  <div
                    className="whitespace-normal [&_a]:text-[#6b1720] [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-[#6b1720] [&_blockquote]:pl-3 [&_blockquote]:italic [&_h2]:mt-2 [&_h2]:mb-1 [&_h2]:font-55-roman [&_h2]:text-lg [&_h3]:mt-2 [&_h3]:mb-1 [&_h3]:font-55-roman [&_h3]:text-base [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5"
                    dangerouslySetInnerHTML={{ __html: sanitizeBasicHtml(value) }}
                  />
                ) : value !== undefined && value !== null && value !== "" ? (
                  String(value)
                ) : (
                  "—"
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
