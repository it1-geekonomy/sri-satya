"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { Typography } from "@/lib/Typography";
import { getStoredToken } from "../_lib/auth";
import {
  fetchDashboardOverview,
  type DashboardOverview,
  type DashboardStatusBreakdown,
} from "../_lib/dashboard-api";
import { CMS_MODULES } from "../_constants/cms-modules";
import { CmsStatusBadge, formatCmsDate } from "./cms/CmsStatusBadge";

type KpiKey = keyof DashboardOverview["counts"];

const KPI_CARDS: {
  key: KpiKey;
  label: string;
  accent: string;
  href: string;
}[] = [
  { key: "projects", label: "Projects", accent: "border-t-[#6b1720]", href: "/admin/projects" },
  { key: "services", label: "Services", accent: "border-t-[#202020]", href: "/admin/services" },
  { key: "blogs", label: "Blog Posts", accent: "border-t-[#6b1720]", href: "/admin/blogs" },
  {
    key: "enquiries",
    label: "Enquiries",
    accent: "border-t-[#202020]",
    href: "/admin/leads-contact",
  },
];

type MonthBucket = {
  key: string;
  label: string;
  count: number;
};

function monthLabelFromKey(key: string): string {
  const [year, month] = key.split("-").map(Number);
  if (!year || !month) return key;
  return new Date(year, month - 1, 1).toLocaleDateString("en-IN", { month: "short" });
}

function buildMonthlyBuckets(
  months: DashboardOverview["enquiriesLastSixMonths"],
): MonthBucket[] {
  return months.map((row) => ({
    key: row.month,
    label: monthLabelFromKey(row.month),
    count: row.count,
  }));
}

export function DashboardView() {
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;

    let cancelled = false;
    void fetchDashboardOverview(token)
      .then((overview) => {
        if (cancelled) return;
        setData(overview);
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load dashboard.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const monthlyLeads = useMemo(
    () => buildMonthlyBuckets(data?.enquiriesLastSixMonths ?? []),
    [data?.enquiriesLastSixMonths],
  );
  const maxMonthlyLeads = useMemo(
    () => Math.max(1, ...monthlyLeads.map((m) => m.count)),
    [monthlyLeads],
  );

  const projectStatus = data?.contentStatus.projects;
  const blogStatus = data?.contentStatus.blogs;
  const serviceStatus = data?.contentStatus.services;
  const projectCategories = data?.projectsByCategory ?? [];
  const maxCategoryCount = useMemo(
    () => Math.max(1, ...projectCategories.map((c) => c.count)),
    [projectCategories],
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#e5e5e2] pb-5 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 bg-[#6b1720]" />
            <span className="font-55-roman text-xs tracking-[0.18em] text-[#626260] uppercase">
              Overview
            </span>
          </div>
          <Typography variant="heading-4" as="h1" className="mt-1 font-55-roman! text-[#202020]">
            Dashboard
          </Typography>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/projects/create"
            className="inline-flex h-10 items-center bg-[#6b1720] px-4 font-55-roman text-xs tracking-[0.06em] text-white uppercase transition-colors hover:bg-[#531118]"
          >
            + New Project
          </Link>
          <Link
            href="/admin/services/create"
            className="inline-flex h-10 items-center border border-[#202020] bg-white px-4 font-55-roman text-xs tracking-[0.06em] text-[#202020] uppercase transition-colors hover:bg-[#202020] hover:text-white"
          >
            + New Service
          </Link>
          <Link
            href="/admin/blogs/create"
            className="inline-flex h-10 items-center border border-[#d6d6d2] bg-white px-4 font-55-roman text-xs tracking-[0.06em] text-[#202020] uppercase transition-colors hover:border-[#202020]"
          >
            + New Blog
          </Link>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="border-l-2 border-[#6b1720] bg-[#fef8f5] px-4 py-3 font-45-light text-sm text-[#6b1720]"
        >
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {KPI_CARDS.map((card) => (
          <Link
            key={card.key}
            href={card.href}
            className={`border border-[#e5e5e2] border-t-2 ${card.accent} bg-white p-5 transition-colors hover:border-[#202020]`}
          >
            <p className="font-55-roman text-xs tracking-[0.08em] text-[#626260] uppercase">
              {card.label}
            </p>
            <p className="mt-2 font-55-roman text-3xl text-[#202020]">
              {loading ? "—" : (data?.counts[card.key] ?? 0)}
            </p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="border border-[#e5e5e2] bg-white p-5 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-[#e5e5e2] pb-3">
            <div>
              <h2 className="font-55-roman text-sm tracking-[0.06em] text-[#202020] uppercase">
                Enquiries (Last 6 Months)
              </h2>
              <p className="mt-0.5 font-45-light text-xs text-[#626260]">
                Monthly contact form submissions
              </p>
            </div>
            <Link
              href="/admin/leads-contact"
              className="font-55-roman text-xs text-[#6b1720] hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="mt-6 flex h-44 items-end justify-between gap-3 px-2">
            {monthlyLeads.map((bucket) => {
              const heightPct = Math.round((bucket.count / maxMonthlyLeads) * 100);
              return (
                <div key={bucket.key} className="flex flex-1 flex-col items-center gap-2">
                  <span className="font-55-roman text-xs text-[#202020]">
                    {loading ? "" : bucket.count}
                  </span>
                  <div className="flex h-32 w-full max-w-[44px] items-end bg-[#fafaf9]">
                    <div
                      className="w-full bg-[#6b1720] transition-all duration-300"
                      style={{
                        height: loading
                          ? "0%"
                          : `${Math.max(bucket.count > 0 ? 10 : 3, heightPct)}%`,
                      }}
                      title={`${bucket.label}: ${bucket.count}`}
                    />
                  </div>
                  <span className="font-45-light text-xs text-[#626260]">{bucket.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="flex flex-col justify-between gap-5 border border-[#e5e5e2] bg-white p-5">
          <div>
            <h2 className="border-b border-[#e5e5e2] pb-3 font-55-roman text-sm tracking-[0.06em] text-[#202020] uppercase">
              Content Status
            </h2>

            <div className="mt-4 space-y-4">
              {(
                [
                  { label: "Projects", stats: projectStatus },
                  { label: "Services", stats: serviceStatus },
                  { label: "Blogs", stats: blogStatus },
                ] as const
              ).map(({ label, stats }) => (
                <StatusBar key={label} label={label} stats={stats} loading={loading} />
              ))}
            </div>
          </div>

          <div>
            <h3 className="border-b border-[#e5e5e2] pb-2 font-55-roman text-xs tracking-[0.06em] text-[#626260] uppercase">
              Projects by Category
            </h3>
            {loading ? (
              <p className="mt-3 font-45-light text-xs text-[#626260]">Loading...</p>
            ) : projectCategories.length === 0 ? (
              <p className="mt-3 font-45-light text-xs text-[#626260]">No projects yet.</p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {projectCategories.map((cat) => (
                  <div key={cat.name}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="min-w-0 flex-1 break-words font-45-light text-[#202020]">
                        {cat.name}
                      </span>
                      <span className="font-55-roman text-[#202020]">{cat.count}</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full bg-[#f0f0ec]">
                      <div
                        className="h-full bg-[#202020]"
                        style={{
                          width: `${Math.round((cat.count / maxCategoryCount) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="border border-[#e5e5e2] bg-white">
          <div className="flex items-center justify-between border-b border-[#e5e5e2] px-5 py-3.5">
            <h2 className="font-55-roman text-sm tracking-[0.06em] text-[#202020] uppercase">
              Recent Enquiries
            </h2>
            <Link
              href="/admin/leads-contact"
              className="font-55-roman text-xs text-[#6b1720] hover:underline"
            >
              View all
            </Link>
          </div>
          {loading ? (
            <p className="p-5 font-45-light text-sm text-[#626260]">Loading...</p>
          ) : (data?.recentEnquiries.length ?? 0) === 0 ? (
            <p className="p-5 font-45-light text-sm text-[#626260]">No enquiries yet.</p>
          ) : (
            <ul className="divide-y divide-[#e5e5e2]">
              {data?.recentEnquiries.map((lead) => (
                <DashboardListRow
                  key={lead.id}
                  title={lead.fullName}
                  meta={
                    <>
                      {lead.email}
                      {lead.createdAt ? (
                        <>
                          <br />
                          <span>{formatCmsDate(lead.createdAt)}</span>
                        </>
                      ) : null}
                    </>
                  }
                  actions={
                    <Link
                      href={`${CMS_MODULES["leads-contact"].basePath}/${lead.id}`}
                      className="border border-[#d6d6d2] px-2.5 py-1 font-55-roman text-[11px] text-[#202020] uppercase hover:border-[#202020]"
                    >
                      View
                    </Link>
                  }
                />
              ))}
            </ul>
          )}
        </section>

        <section className="border border-[#e5e5e2] bg-white">
          <div className="flex items-center justify-between border-b border-[#e5e5e2] px-5 py-3.5">
            <h2 className="font-55-roman text-sm tracking-[0.06em] text-[#202020] uppercase">
              Recent Content
            </h2>
            <div className="flex flex-wrap items-center justify-end gap-3">
              <Link
                href="/admin/projects"
                className="font-55-roman text-xs text-[#6b1720] hover:underline"
              >
                Projects
              </Link>
              <Link
                href="/admin/services"
                className="font-55-roman text-xs text-[#6b1720] hover:underline"
              >
                Services
              </Link>
              <Link
                href="/admin/blogs"
                className="font-55-roman text-xs text-[#6b1720] hover:underline"
              >
                Blogs
              </Link>
            </div>
          </div>
          {loading ? (
            <p className="p-5 font-45-light text-sm text-[#626260]">Loading...</p>
          ) : !data?.recentProjects.length &&
            !data?.recentServices.length &&
            !data?.recentBlogs.length ? (
            <p className="p-5 font-45-light text-sm text-[#626260]">No content yet.</p>
          ) : (
            <ul className="divide-y divide-[#e5e5e2]">
              {data?.recentProjects.map((proj) => (
                <DashboardListRow
                  key={`p-${proj.id}`}
                  title={proj.title}
                  meta={
                    <>
                      <span className="font-55-roman text-[11px] tracking-[0.06em] text-[#8e8e8e] uppercase">
                        Project
                      </span>
                      <span className="mt-1 block break-words">{proj.category}</span>
                    </>
                  }
                  actions={
                    <>
                      <CmsStatusBadge status={proj.status} />
                      <Link
                        href={`/admin/projects/${proj.id}/edit`}
                        className="border border-[#d6d6d2] px-2.5 py-1 font-55-roman text-[11px] text-[#202020] uppercase hover:border-[#202020]"
                      >
                        Edit
                      </Link>
                    </>
                  }
                />
              ))}
              {data?.recentServices.map((service) => (
                <DashboardListRow
                  key={`s-${service.id}`}
                  title={service.serviceName}
                  meta={
                    <>
                      <span className="font-55-roman text-[11px] tracking-[0.06em] text-[#8e8e8e] uppercase">
                        Service
                      </span>
                      {service.title ? (
                        <span className="mt-1 block break-words">Page: {service.title}</span>
                      ) : null}
                    </>
                  }
                  actions={
                    <>
                      <CmsStatusBadge status={service.status} />
                      <Link
                        href={`/admin/services/${service.id}/edit`}
                        className="border border-[#d6d6d2] px-2.5 py-1 font-55-roman text-[11px] text-[#202020] uppercase hover:border-[#202020]"
                      >
                        Edit
                      </Link>
                    </>
                  }
                />
              ))}
              {data?.recentBlogs.map((blog) => (
                <DashboardListRow
                  key={`b-${blog.id}`}
                  title={blog.title}
                  meta={
                    <>
                      <span className="font-55-roman text-[11px] tracking-[0.06em] text-[#8e8e8e] uppercase">
                        Blog
                      </span>
                      <span className="mt-1 block break-words">{blog.category}</span>
                    </>
                  }
                  actions={
                    <>
                      <CmsStatusBadge status={blog.status} />
                      <Link
                        href={`/admin/blogs/${blog.id}/edit`}
                        className="border border-[#d6d6d2] px-2.5 py-1 font-55-roman text-[11px] text-[#202020] uppercase hover:border-[#202020]"
                      >
                        Edit
                      </Link>
                    </>
                  }
                />
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function DashboardListRow({
  title,
  meta,
  actions,
}: {
  title: string;
  meta: ReactNode;
  actions: ReactNode;
}) {
  return (
    <li className="px-5 py-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-5">
        <div className="min-w-0 flex-1">
          <p className="font-55-roman text-sm leading-snug break-words text-[#202020]">{title}</p>
          <div className="mt-1.5 font-45-light text-xs leading-relaxed break-words text-[#626260]">
            {meta}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
          {actions}
        </div>
      </div>
    </li>
  );
}

function StatusBar({
  label,
  stats,
  loading,
}: {
  label: string;
  stats?: DashboardStatusBreakdown;
  loading: boolean;
}) {
  if (loading || !stats) {
    return (
      <div>
        <div className="flex items-center justify-between text-xs">
          <span className="font-55-roman text-[#202020]">{label}</span>
          <span className="font-45-light text-[#626260]">—</span>
        </div>
        <div className="mt-1.5 h-2.5 w-full bg-[#f0f0ec]" />
      </div>
    );
  }

  const total = Math.max(1, stats.total);
  const pubPct = Math.round((stats.published / total) * 100);
  const draftPct = Math.round((stats.draft / total) * 100);

  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="font-55-roman text-[#202020]">{label}</span>
        <span className="font-45-light text-[#626260]">
          {stats.published} published · {stats.draft} draft
        </span>
      </div>
      <div className="mt-1.5 flex h-2.5 w-full overflow-hidden bg-[#f0f0ec]">
        <div className="bg-[#6b1720]" style={{ width: `${pubPct}%` }} />
        <div className="bg-[#a3a39e]" style={{ width: `${draftPct}%` }} />
      </div>
    </div>
  );
}