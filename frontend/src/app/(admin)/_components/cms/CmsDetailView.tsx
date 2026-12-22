"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getStoredToken } from "../../_lib/auth";
import { cmsDelete, cmsGetById, type CmsRecord } from "../../_lib/cms-api";
import { CMS_MODULES, type CmsModuleKey } from "../../_constants/cms-modules";
import { CmsStatusBadge, formatCmsDate } from "./CmsStatusBadge";
import { useCmsDialog } from "./CmsDialogProvider";
import { CmsPageHeader } from "./CmsPageHeader";
import { CmsImageLightbox } from "./CmsImageLightbox";

const IMAGE_KEYS = [
  "bannerImageUrl",
  "contentImageUrl",
  "cardImageUrl",
  "imageUrl",
  "certificateImageUrl",
  "logoUrl",
  "teamImageUrl",
  "photoUrl",
  "serviceImageUrl",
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
  inquiryType: "Inquiry Type",
  resumeUrl: "Resume",
  position: "Position Applying For",
  cardImageUrl: "Card Image",
};

const LINK_KEYS = new Set(["resumeUrl"]);

function formatInquiryType(value: unknown): string {
  if (value === "job") return "Careers / Job Application";
  if (value === "enquiry") return "Contact Us Enquiry";
  return value !== undefined && value !== null && value !== ""
    ? String(value)
    : "—";
}

type ScopeItem = { title?: string; description?: string };

function renderScopeItems(value: unknown): ReactNode {
  if (!Array.isArray(value) || value.length === 0) return "—";
  return (
    <ul className="list-disc space-y-2 pl-5">
      {value.map((item, index) => {
        if (!item || typeof item !== "object") return null;
        const row = item as ScopeItem;
        const title = row.title?.trim() || `Item ${index + 1}`;
        const description = row.description?.trim();
        return (
          <li key={`${title}-${index}`}>
            <span className="font-55-roman text-[#202020]">{title}</span>
            {description ? (
              <span className="mt-0.5 block text-[#626260]">{description}</span>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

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
  const { confirm, toast } = useCmsDialog();

  const [record, setRecord] = useState<CmsRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [preview, setPreview] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setRecord(null);
    setError(null);
    if (!id) {
      return;
    }

    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      setError("Record not found.");
      return;
    }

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

    const ok = await confirm({
      title: `Delete ${config.singularTitle}`,
      message: `Move this ${config.singularTitle.toLowerCase()} to trash? You can restore it from the list Trash tab.`,
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;

    setDeleting(true);
    try {
      await cmsDelete(config.endpoint, id, token);
      toast({
        message: `${config.singularTitle} moved to trash.`,
        variant: "success",
      });
      router.replace(config.basePath);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete record.");
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <CmsPageHeader
          moduleKey={moduleKey}
          segment="detail"
          recordId={id}
          record={record ?? undefined}
        />
        <p className="font-45-light text-sm text-[#626260]">
          Loading {config.singularTitle.toLowerCase()}...
        </p>
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="flex flex-col gap-6">
        <CmsPageHeader
          moduleKey={moduleKey}
          segment="detail"
          recordId={id}
          record={record ?? undefined}
        />
        <div
          role="alert"
          className="border-l-2 border-[#6b1720] bg-[#fef8f5] px-4 py-3 font-45-light text-sm text-[#6b1720]"
        >
          {error ?? "Record not found."}
        </div>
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
      <CmsPageHeader
        moduleKey={moduleKey}
        segment="detail"
        recordId={id}
        record={record}
        actions={
          <>
            <Link
              href={`${config.basePath}/${id}/edit`}
              className="inline-flex h-9 min-w-[5.5rem] items-center justify-center bg-[#202020] px-3 font-55-roman text-sm tracking-[0.04em] text-white uppercase transition-colors hover:bg-[#3a3a38] sm:h-10 sm:px-4"
            >
              Edit
            </Link>
            <button
              type="button"
              disabled={deleting}
              onClick={handleDelete}
              className="inline-flex h-9 min-w-[5.5rem] cursor-pointer items-center justify-center border border-[#6b1720] px-3 font-55-roman text-sm tracking-[0.04em] text-[#6b1720] uppercase transition-colors hover:bg-[#6b1720] hover:text-white disabled:opacity-50 sm:h-10 sm:px-4"
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
          </>
        }
      />

      {/* Media previews */}
      {(images.length > 0 || gallery.length > 0) && (
        <div className="border border-[#e5e5e2] bg-white p-6">
          <p className="font-55-roman text-sm tracking-[0.1em] text-[#4a4a48] uppercase">
            Media
          </p>
          <div className="mt-4 flex flex-wrap gap-6">
            {images.map(({ key, url }) => (
              <div key={key} className="space-y-1.5">
                <p className="font-55-roman text-sm text-[#4a4a48]">
                  {formatFieldLabel(key)}
                </p>
                <button
                  type="button"
                  onClick={() => setPreview({ src: url, alt: formatFieldLabel(key) })}
                  className="block cursor-zoom-in border border-[#e5e5e2] bg-[#fafaf9] p-1"
                  title="Click to preview"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={formatFieldLabel(key)}
                    className="max-h-64 w-auto max-w-full object-contain"
                  />
                </button>
              </div>
            ))}
          </div>

          {gallery.length > 0 && (
            <div className="mt-6">
              <p className="font-55-roman text-sm text-[#4a4a48]">Gallery Images</p>
              <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {gallery.map((url, index) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() =>
                      setPreview({ src: url, alt: `Project gallery item ${index + 1}` })
                    }
                    className="relative aspect-14/9 w-full cursor-zoom-in overflow-hidden border border-[#e5e5e2] bg-[#fafaf9]"
                    title="Click to preview"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Project gallery item ${index + 1}`}
                      className="h-full w-full object-contain"
                    />
                  </button>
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
              <dt className="font-55-roman text-sm tracking-[0.04em] text-[#4a4a48] uppercase">
                {formatFieldLabel(key)}
              </dt>
              <dd className="font-45-light text-base break-words whitespace-pre-wrap text-[#202020]">
                {key === "status" ? (
                  <CmsStatusBadge status={value} />
                ) : key === "inquiryType" ? (
                  formatInquiryType(value)
                ) : LINK_KEYS.has(key) && typeof value === "string" && value ? (
                  <a
                    href={value}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-55-roman text-[#6b1720] underline underline-offset-2 break-all"
                  >
                    View / Download Resume
                  </a>
                ) : isDate ? (
                  formatCmsDate(value)
                ) : key === "scopeItems" ? (
                  renderScopeItems(value)
                ) : RICH_TEXT_KEYS.has(key) && typeof value === "string" && value ? (
                  <div
                    className="whitespace-normal [&_a]:text-[#6b1720] [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-[#6b1720] [&_blockquote]:pl-3 [&_blockquote]:italic [&_h2]:mt-2 [&_h2]:mb-1 [&_h2]:font-55-roman [&_h2]:text-lg [&_h3]:mt-2 [&_h3]:mb-1 [&_h3]:font-55-roman [&_h3]:text-base [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5"
                    dangerouslySetInnerHTML={{ __html: sanitizeBasicHtml(value) }}
                  />
                ) : key === "sections" && Array.isArray(value) ? (
                  value.length === 0 ? (
                    <span className="text-[#8e8e8e]">—</span>
                  ) : (
                    <div className="space-y-3">
                      {(value as { type?: string; title?: string; content?: string; rows?: { label?: string; value?: string }[]; items?: { label?: string; value?: string }[] }[]).map(
                        (sec, idx) => (
                          <div key={idx} className="border border-[#e5e5e2] bg-[#fafaf9] p-3">
                            <p className="font-55-roman text-xs text-[#6b1720] uppercase">
                              {sec.title || sec.type || `Section ${idx + 1}`}
                            </p>
                            {sec.type === "text" && sec.content && (
                              <p className="mt-1 text-sm text-[#202020]">{sec.content}</p>
                            )}
                            {sec.type === "table" && Array.isArray(sec.rows) && (
                              <ul className="mt-1.5 space-y-1 text-xs">
                                {sec.rows.map((r, rIdx) => (
                                  <li key={rIdx}>
                                    <span className="font-55-roman">{r.label}:</span> {r.value}
                                  </li>
                                ))}
                              </ul>
                            )}
                            {sec.type === "highlights" && Array.isArray(sec.items) && (
                              <div className="mt-1.5 flex flex-wrap gap-3 text-xs">
                                {sec.items.map((it, iIdx) => (
                                  <span key={iIdx} className="border border-[#e5e5e2] bg-white px-2.5 py-1">
                                    <strong>{it.value}</strong> — {it.label}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        ),
                      )}
                    </div>
                  )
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

      <CmsImageLightbox
        src={preview?.src ?? null}
        alt={preview?.alt ?? "Image preview"}
        onClose={() => setPreview(null)}
      />
    </div>
  );
}
