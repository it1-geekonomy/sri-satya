"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { getStoredToken } from "../../_lib/auth";
import {
  cmsDelete,
  cmsList,
  cmsRestore,
  type CmsPaginationMeta,
  type CmsRecord,
} from "../../_lib/cms-api";
import { CMS_MODULES, type CmsModuleKey } from "../../_constants/cms-modules";
import { CategoryManagerModal } from "./CategoryManagerModal";
import { CmsStatusBadge, formatCmsDate } from "./CmsStatusBadge";
import { CmsPageHeader } from "./CmsPageHeader";
import { useCmsDialog } from "./CmsDialogProvider";
import { CmsSelect } from "./CmsSelect";

const STATUS_FILTER_OPTIONS = [
  { label: "All statuses", value: "all" },
  { label: "Published", value: "published" },
  { label: "Draft", value: "draft" },
  { label: "Archived", value: "archived" },
] as const;

const DEFAULT_META: CmsPaginationMeta = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 1,
};

const SEARCH_DEBOUNCE_MS = 400;

function EyeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

function RestoreIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export function CmsListView({ moduleKey }: { moduleKey: CmsModuleKey }) {
  const config = CMS_MODULES[moduleKey];
  const { confirm, toast } = useCmsDialog();

  const [items, setItems] = useState<CmsRecord[]>([]);
  const [meta, setMeta] = useState<CmsPaginationMeta>(DEFAULT_META);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tab, setTab] = useState<"active" | "trash">("active");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const loadRecords = useCallback(async () => {
    const token = getStoredToken();
    if (!token) return;

    try {
      const result = await cmsList(config.endpoint, token, {
        page,
        limit: 10,
        search: searchQuery,
        status: statusFilter,
        deleted: tab === "trash",
      });
      setItems(result.items);
      setMeta(result.meta);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load records.");
    } finally {
      setLoading(false);
    }
  }, [config.endpoint, page, searchQuery, statusFilter, tab]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const next = searchInput.trim();
      setSearchQuery((prev) => {
        if (prev !== next) setPage(1);
        return next;
      });
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(id);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    loadRecords().finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [loadRecords]);

  const handleDelete = async (id: string) => {
    const token = getStoredToken();
    if (!token) return;

    const ok = await confirm({
      title: `Delete ${config.singularTitle}`,
      message: `Move this ${config.singularTitle.toLowerCase()} to trash? You can restore it later from the Trash tab.`,
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;

    setBusyId(id);
    setError(null);
    try {
      await cmsDelete(config.endpoint, id, token);
      toast({
        message: `${config.singularTitle} moved to trash.`,
        variant: "success",
      });
      await loadRecords();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete record.");
    } finally {
      setBusyId(null);
    }
  };

  const handleRestore = async (id: string) => {
    const token = getStoredToken();
    if (!token) return;

    setBusyId(id);
    setError(null);
    try {
      await cmsRestore(config.endpoint, id, token);
      toast({
        message: `${config.singularTitle} restored.`,
        variant: "success",
      });
      await loadRecords();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to restore record.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <CmsPageHeader
        moduleKey={moduleKey}
        segment="list"
        actions={
          config.allowCreate === false ? undefined : (
            <Link
              href={`${config.basePath}/create`}
              className="inline-flex h-9 w-full max-w-[16.5rem] items-center justify-center bg-[#6b1720] px-3 font-55-roman text-sm tracking-[0.04em] text-white uppercase transition-colors hover:bg-[#531118] sm:h-10 sm:w-auto sm:max-w-none sm:px-4"
            >
              <span className="sm:hidden">+ Create</span>
              <span className="hidden sm:inline">{`Create ${config.singularTitle}`}</span>
            </Link>
          )
        }
      />

      {config.categoryEndpoint && categoriesOpen && (
        <CategoryManagerModal
          open={categoriesOpen}
          title={`${config.title} Categories`}
          endpoint={config.categoryEndpoint}
          onClose={() => setCategoriesOpen(false)}
        />
      )}

      {/* Tabs + Filters */}
      <div className="flex flex-col items-center gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
        {config.supportsTrash ? (
          <div className="inline-flex w-fit border border-[#e5e5e2] bg-[#fafaf9] p-0.5 sm:p-1">
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setTab("active");
                setPage(1);
              }}
              className={cn(
                "cursor-pointer px-3 py-1 font-55-roman text-sm tracking-[0.04em] uppercase transition-colors sm:px-4 sm:py-1.5",
                tab === "active"
                  ? "bg-[#202020] text-white"
                  : "text-[#626260] hover:text-[#202020]",
              )}
            >
              Active
            </button>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setTab("trash");
                setPage(1);
              }}
              className={cn(
                "cursor-pointer px-3 py-1 font-55-roman text-sm tracking-[0.04em] uppercase transition-colors sm:px-4 sm:py-1.5",
                tab === "trash"
                  ? "bg-[#202020] text-white"
                  : "text-[#626260] hover:text-[#202020]",
              )}
            >
              Trash
            </button>
          </div>
        ) : (
          <div />
        )}

        <div className="flex w-full max-w-sm flex-col gap-2.5 sm:max-w-none sm:flex-row sm:items-center sm:gap-3">
          {config.supportsSearch && (
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={`Search ${config.title.toLowerCase()}...`}
              aria-label={`Search ${config.title}`}
              className="h-9 w-full border border-[#d6d6d2] bg-white px-3 font-45-light text-base text-[#202020] placeholder:text-[#8e8e8e] focus:border-[#202020] focus:outline-none sm:h-10 sm:w-64"
            />
          )}

          {config.supportsStatusFilter && tab === "active" && (
            <CmsSelect
              value={statusFilter}
              onChange={(next) => {
                setLoading(true);
                setStatusFilter(next);
                setPage(1);
              }}
              options={STATUS_FILTER_OPTIONS}
              aria-label="Filter by status"
              className="w-full sm:w-44"
            />
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="border-l-2 border-[#6b1720] bg-[#fef8f5] px-4 py-3 font-45-light text-sm text-[#6b1720]"
        >
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto border border-[#e5e5e2] bg-white">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#e5e5e2] bg-[#fafaf9]">
              {config.columns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 font-55-roman text-sm tracking-[0.06em] text-[#4a4a48] uppercase"
                >
                  {col.label}
                </th>
              ))}
              <th className="px-4 py-3 text-right font-55-roman text-sm tracking-[0.06em] text-[#4a4a48] uppercase">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#efefeb]">
            {loading ? (
              <tr>
                <td
                  colSpan={config.columns.length + 1}
                  className="px-4 py-10 text-center font-45-light text-sm text-[#626260]"
                >
                  Loading {config.title.toLowerCase()}...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td
                  colSpan={config.columns.length + 1}
                  className="px-4 py-10 text-center font-45-light text-sm text-[#626260]"
                >
                  {tab === "trash"
                    ? `No deleted ${config.title.toLowerCase()} found.`
                    : `No ${config.title.toLowerCase()} found.`}
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-[#fafaf9]/70">
                  {config.columns.map((col) => {
                    const value = item[col.key];
                    if (col.kind === "image") {
                      const src = typeof value === "string" ? value : "";
                      return (
                        <td key={col.key} className="px-4 py-3">
                          {src ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={src}
                              alt=""
                              className="h-11 w-16 border border-[#e5e5e2] bg-[#f4f4f2] object-cover"
                            />
                          ) : (
                            <span className="inline-flex h-11 w-16 items-center justify-center border border-[#e5e5e2] bg-[#fafaf9] text-xs text-[#8e8e8e]">
                              —
                            </span>
                          )}
                        </td>
                      );
                    }
                    if (col.kind === "status") {
                      return (
                        <td key={col.key} className="px-4 py-3">
                          <CmsStatusBadge status={value} />
                        </td>
                      );
                    }
                    if (col.kind === "date") {
                      return (
                        <td
                          key={col.key}
                          className="px-4 py-3 font-45-light text-base text-[#4a4a48]"
                        >
                          {formatCmsDate(value)}
                        </td>
                      );
                    }
                    const displayValue =
                      col.key === "inquiryType"
                        ? value === "job"
                          ? "Job"
                          : value === "enquiry"
                            ? "Enquiry"
                            : value
                        : value;

                    return (
                      <td
                        key={col.key}
                        className="max-w-[260px] truncate px-4 py-3 font-45-light text-base text-[#202020]"
                      >
                        {displayValue !== undefined &&
                        displayValue !== null &&
                        displayValue !== ""
                          ? String(displayValue)
                          : "—"}
                      </td>
                    );
                  })}

                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      {tab === "active" ? (
                        <>
                          <Link
                            href={`${config.basePath}/${item.id}`}
                            aria-label={`View ${config.singularTitle}`}
                            title="View"
                            className="inline-flex size-8 items-center justify-center border border-[#d6d6d2] text-[#202020] transition-colors hover:border-[#202020] hover:bg-[#fafaf9]"
                          >
                            <EyeIcon />
                          </Link>
                          <Link
                            href={`${config.basePath}/${item.id}/edit`}
                            aria-label={`Edit ${config.singularTitle}`}
                            title="Edit"
                            className="inline-flex size-8 items-center justify-center border border-[#d6d6d2] text-[#202020] transition-colors hover:border-[#6b1720] hover:text-[#6b1720]"
                          >
                            <PencilIcon />
                          </Link>
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => handleDelete(item.id)}
                            aria-label={`Delete ${config.singularTitle}`}
                            title="Delete"
                            className="inline-flex size-8 cursor-pointer items-center justify-center border border-[#d6d6d2] text-[#6b1720] transition-colors hover:border-[#6b1720] hover:bg-[#6b1720] hover:text-white disabled:opacity-50"
                          >
                            <TrashIcon />
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleRestore(item.id)}
                          aria-label={`Restore ${config.singularTitle}`}
                          title="Restore"
                          className="inline-flex size-8 cursor-pointer items-center justify-center border border-[#6b1720] text-[#6b1720] transition-colors hover:bg-[#6b1720] hover:text-white disabled:opacity-50"
                        >
                          <RestoreIcon />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col items-center gap-3 text-sm text-[#626260] sm:flex-row sm:justify-between">
        <span className="font-45-light whitespace-nowrap">
          Showing {items.length} of {meta.total} {meta.total === 1 ? "record" : "records"}
        </span>

        {meta.totalPages > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => {
                setLoading(true);
                setPage((p) => Math.max(1, p - 1));
              }}
              className="cursor-pointer border border-[#d6d6d2] px-3 py-1.5 font-55-roman text-sm text-[#202020] uppercase whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40"
            >
              Prev
            </button>
            <span className="px-2 font-45-light text-sm whitespace-nowrap">
              Page {meta.page} of {meta.totalPages}
            </span>
            <button
              type="button"
              disabled={page >= meta.totalPages}
              onClick={() => {
                setLoading(true);
                setPage((p) => p + 1);
              }}
              className="cursor-pointer border border-[#d6d6d2] px-3 py-1.5 font-55-roman text-sm text-[#202020] uppercase whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
