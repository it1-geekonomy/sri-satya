"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Typography } from "@/lib/Typography";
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

const DEFAULT_META: CmsPaginationMeta = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 1,
};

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

  const [items, setItems] = useState<CmsRecord[]>([]);
  const [meta, setMeta] = useState<CmsPaginationMeta>(DEFAULT_META);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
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
        search,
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
  }, [config.endpoint, page, search, statusFilter, tab]);

  useEffect(() => {
    let cancelled = false;
    const token = getStoredToken();
    if (!token) return;

    cmsList(config.endpoint, token, {
      page,
      limit: 10,
      search,
      status: statusFilter,
      deleted: tab === "trash",
    })
      .then((result) => {
        if (cancelled) return;
        setItems(result.items);
        setMeta(result.meta);
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load records.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [config.endpoint, page, search, statusFilter, tab]);

  const handleDelete = async (id: string) => {
    const token = getStoredToken();
    if (!token) return;
    if (!window.confirm(`Delete this ${config.singularTitle.toLowerCase()}?`)) return;

    setBusyId(id);
    setError(null);
    try {
      await cmsDelete(config.endpoint, id, token);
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
      await loadRecords();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to restore record.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#e5e5e2] pb-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 bg-[#6b1720]" />
            <span className="font-55-roman text-xs tracking-[0.18em] text-[#626260] uppercase">
              CMS Module
            </span>
          </div>
          <Typography variant="heading-4" as="h1" className="mt-1 font-55-roman! text-[#202020]">
            {config.title}
          </Typography>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {config.categoryEndpoint && (
            <button
              type="button"
              onClick={() => setCategoriesOpen(true)}
              className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center border border-[#d6d6d2] bg-white px-5 font-55-roman text-xs tracking-[0.06em] text-[#202020] uppercase transition-colors hover:border-[#202020]"
            >
              Categories
            </button>
          )}
          {config.allowCreate !== false &&
            (config.maxItems &&
            tab === "active" &&
            statusFilter === "all" &&
            !search.trim() &&
            meta.total >= config.maxItems ? (
              <span
                title={`Maximum of ${config.maxItems} ${config.title.toLowerCase()} allowed`}
                className="inline-flex h-11 shrink-0 items-center justify-center border border-[#e5e5e2] bg-[#fafaf9] px-5 font-55-roman text-xs tracking-[0.06em] text-[#626260] uppercase"
              >
                Max {config.maxItems} Reached
              </span>
            ) : (
              <Link
                href={`${config.basePath}/create`}
                className="inline-flex h-11 shrink-0 items-center justify-center bg-[#6b1720] px-5 font-55-roman text-xs tracking-[0.06em] text-white uppercase transition-colors hover:bg-[#531118]"
              >
                + Create {config.singularTitle}
              </Link>
            ))}
        </div>
      </div>

      {config.categoryEndpoint && categoriesOpen && (
        <CategoryManagerModal
          open={categoriesOpen}
          title={`${config.title} Categories`}
          endpoint={config.categoryEndpoint}
          onClose={() => setCategoriesOpen(false)}
        />
      )}

      {/* Tabs + Filters */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        {config.supportsTrash ? (
          <div className="inline-flex w-fit border border-[#e5e5e2] bg-[#fafaf9] p-1">
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setTab("active");
                setPage(1);
              }}
              className={cn(
                "cursor-pointer px-4 py-1.5 font-55-roman text-xs tracking-[0.06em] uppercase transition-colors",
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
                "cursor-pointer px-4 py-1.5 font-55-roman text-xs tracking-[0.06em] uppercase transition-colors",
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

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {config.supportsSearch && (
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setLoading(true);
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={`Search ${config.title.toLowerCase()}...`}
              aria-label={`Search ${config.title}`}
              className="h-10 w-full border border-[#d6d6d2] bg-white px-3 font-45-light text-sm text-[#202020] placeholder:text-[#8e8e8e] focus:border-[#202020] focus:outline-none sm:w-64"
            />
          )}

          {config.supportsStatusFilter && tab === "active" && (
            <select
              value={statusFilter}
              onChange={(e) => {
                setLoading(true);
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by status"
              className="h-10 border border-[#d6d6d2] bg-white px-3 font-45-light text-sm text-[#202020] focus:border-[#202020] focus:outline-none"
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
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
                  className="px-4 py-3 font-55-roman text-xs tracking-[0.08em] text-[#626260] uppercase"
                >
                  {col.label}
                </th>
              ))}
              <th className="px-4 py-3 text-right font-55-roman text-xs tracking-[0.08em] text-[#626260] uppercase">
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
                          className="px-4 py-3 font-45-light text-sm text-[#4a4a48]"
                        >
                          {formatCmsDate(value)}
                        </td>
                      );
                    }
                    return (
                      <td
                        key={col.key}
                        className="max-w-[260px] truncate px-4 py-3 font-45-light text-sm text-[#202020]"
                      >
                        {value !== undefined && value !== null && value !== ""
                          ? String(value)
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
      <div className="flex items-center justify-between text-sm text-[#626260]">
        <span className="font-45-light">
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
              className="cursor-pointer border border-[#d6d6d2] px-3 py-1.5 font-55-roman text-xs text-[#202020] uppercase disabled:cursor-not-allowed disabled:opacity-40"
            >
              Prev
            </button>
            <span className="px-2 font-45-light text-xs">
              Page {meta.page} of {meta.totalPages}
            </span>
            <button
              type="button"
              disabled={page >= meta.totalPages}
              onClick={() => {
                setLoading(true);
                setPage((p) => p + 1);
              }}
              className="cursor-pointer border border-[#d6d6d2] px-3 py-1.5 font-55-roman text-xs text-[#202020] uppercase disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
