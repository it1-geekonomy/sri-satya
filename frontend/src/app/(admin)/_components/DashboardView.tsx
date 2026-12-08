"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Typography } from "@/lib/Typography";
import { getStoredToken } from "../_lib/auth";
import { cmsList, type CmsRecord } from "../_lib/cms-api";
import { CMS_MODULES, type CmsModuleKey } from "../_constants/cms-modules";
import { CmsStatusBadge, formatCmsDate } from "./cms/CmsStatusBadge";

type DashboardData = {
  counts: Partial<Record<CmsModuleKey, number>>;
  leads: CmsRecord[];
  projects: CmsRecord[];
  blogs: CmsRecord[];
};

const KPI_CARDS: { key: CmsModuleKey; label: string; accent: string }[] = [
  { key: "projects", label: "Projects", accent: "border-t-[#6b1720]" },
  { key: "blogs", label: "Blog Posts", accent: "border-t-[#202020]" },
  { key: "leads-contact", label: "Enquiries", accent: "border-t-[#6b1720]" },
  { key: "clients", label: "Clients", accent: "border-t-[#202020]" },
];

type MonthBucket = {
  key: string;
  label: string;
  count: number;
};

function buildLastSixMonths(leads: CmsRecord[]): MonthBucket[] {
  const now = new Date();
  const buckets: MonthBucket[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-IN", { month: "short" });
    buckets.push({ key, label, count: 0 });
  }

  const map = new Map(buckets.map((b) => [b.key, b]));
  for (const lead of leads) {
    if (typeof lead.createdAt !== "string") continue;
    const d = new Date(lead.createdAt);
    if (Number.isNaN(d.getTime())) continue;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const bucket = map.get(key);
    if (bucket) bucket.count += 1;
  }
  return buckets;
}

function countByStatus(records: CmsRecord[]) {
  let published = 0;
  let draft = 0;
  let archived = 0;
  for (const r of records) {
    if (r.status === "published") published += 1;
    else if (r.status === "archived") archived += 1;
    else draft += 1;
  }
  return { published, draft, archived, total: records.length };
}

function countByCategory(records: CmsRecord[]): { name: string; count: number }[] {
  const map = new Map<string, number>();
  for (const r of records) {
    const cat = typeof r.category === "string" && r.category.trim() ? r.category.trim() : "Uncategorized";
    map.set(cat, (map.get(cat) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
}

export function DashboardView() {
  const [data, setData] = useState<DashboardData>({
    counts: {},
    leads: [],
    projects: [],
    blogs: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;

    let cancelled = false;
    const emptyRes = {
      items: [] as CmsRecord[],
      meta: { total: 0, page: 1, limit: 100, totalPages: 1 },
    };

    void Promise.all([
      cmsList("/projects", token, { limit: 100 }).catch(() => emptyRes),
      cmsList("/blogs", token, { limit: 100 }).catch(() => emptyRes),
      cmsList("/leads-contact", token, { limit: 100 }).catch(() => emptyRes),
      cmsList("/clients", token, { limit: 1 }).catch(() => emptyRes),
    ])
      .then(([projectsRes, blogsRes, leadsRes, clientsRes]) => {
        if (cancelled) return;
        setData({
          counts: {
            projects: projectsRes.meta.total,
            blogs: blogsRes.meta.total,
            "leads-contact": leadsRes.meta.total,
            clients: clientsRes.meta.total,
          },
          leads: leadsRes.items,
          projects: projectsRes.items,
          blogs: blogsRes.items,
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const monthlyLeads = useMemo(() => buildLastSixMonths(data.leads), [data.leads]);
  const maxMonthlyLeads = useMemo(
    () => Math.max(1, ...monthlyLeads.map((m) => m.count)),
    [monthlyLeads],
  );

  const projectStatus = useMemo(() => countByStatus(data.projects), [data.projects]);
  const blogStatus = useMemo(() => countByStatus(data.blogs), [data.blogs]);
  const projectCategories = useMemo(() => countByCategory(data.projects), [data.projects]);
  const maxCategoryCount = useMemo(
    () => Math.max(1, ...projectCategories.map((c) => c.count)),
    [projectCategories],
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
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
            href="/admin/blogs/create"
            className="inline-flex h-10 items-center border border-[#202020] bg-white px-4 font-55-roman text-xs tracking-[0.06em] text-[#202020] uppercase transition-colors hover:bg-[#202020] hover:text-white"
          >
            + New Blog
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {KPI_CARDS.map((card) => {
          const mod = CMS_MODULES[card.key];
          return (
            <Link
              key={card.key}
              href={mod.basePath}
              className={`border border-[#e5e5e2] border-t-2 ${card.accent} bg-white p-5 transition-colors hover:border-[#202020]`}
            >
              <p className="font-55-roman text-xs tracking-[0.08em] text-[#626260] uppercase">
                {card.label}
              </p>
              <p className="mt-2 font-55-roman text-3xl text-[#202020]">
                {loading ? "—" : (data.counts[card.key] ?? 0)}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Monthly Enquiries Bar Chart */}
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
                <div
                  key={bucket.key}
                  className="flex flex-1 flex-col items-center gap-2"
                >
                  <span className="font-55-roman text-xs text-[#202020]">
                    {loading ? "" : bucket.count}
                  </span>
                  <div className="flex h-32 w-full max-w-[44px] items-end bg-[#fafaf9]">
                    <div
                      className="w-full bg-[#6b1720] transition-all duration-300"
                      style={{ height: loading ? "0%" : `${Math.max(bucket.count > 0 ? 10 : 3, heightPct)}%` }}
                      title={`${bucket.label}: ${bucket.count}`}
                    />
                  </div>
                  <span className="font-45-light text-xs text-[#626260]">
                    {bucket.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Content Status & Category Breakdown */}
        <section className="flex flex-col justify-between gap-5 border border-[#e5e5e2] bg-white p-5">
          <div>
            <h2 className="border-b border-[#e5e5e2] pb-3 font-55-roman text-sm tracking-[0.06em] text-[#202020] uppercase">
              Content Status
            </h2>

            <div className="mt-4 space-y-4">
              {[
                { label: "Projects", stats: projectStatus },
                { label: "Blogs", stats: blogStatus },
              ].map(({ label, stats }) => {
                const total = Math.max(1, stats.total);
                const pubPct = Math.round((stats.published / total) * 100);
                const draftPct = Math.round((stats.draft / total) * 100);
                return (
                  <div key={label}>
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
              })}
            </div>
          </div>

          <div>
            <h3 className="border-b border-[#e5e5e2] pb-2 font-55-roman text-xs tracking-[0.06em] text-[#626260] uppercase">
              Projects by Category
            </h3>
            {projectCategories.length === 0 ? (
              <p className="mt-3 font-45-light text-xs text-[#626260]">No projects yet.</p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {projectCategories.map((cat) => (
                  <div key={cat.name}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="truncate font-45-light text-[#202020]">{cat.name}</span>
                      <span className="font-55-roman text-[#202020]">{cat.count}</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full bg-[#f0f0ec]">
                      <div
                        className="h-full bg-[#202020]"
                        style={{ width: `${Math.round((cat.count / maxCategoryCount) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Recent Enquiries & Recent Content */}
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
          ) : data.leads.length === 0 ? (
            <p className="p-5 font-45-light text-sm text-[#626260]">No enquiries yet.</p>
          ) : (
            <ul className="divide-y divide-[#e5e5e2]">
              {data.leads.slice(0, 5).map((lead) => (
                <li key={lead.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-55-roman text-sm text-[#202020]">
                      {typeof lead.fullName === "string" ? lead.fullName : "—"}
                    </p>
                    <p className="truncate font-45-light text-xs text-[#626260]">
                      {typeof lead.email === "string" ? lead.email : ""}
                      {lead.createdAt ? ` · ${formatCmsDate(lead.createdAt)}` : ""}
                    </p>
                  </div>
                  <Link
                    href={`/admin/leads-contact/${lead.id}`}
                    className="shrink-0 border border-[#d6d6d2] px-2.5 py-1 font-55-roman text-[11px] text-[#202020] uppercase hover:border-[#202020]"
                  >
                    View
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="border border-[#e5e5e2] bg-white">
          <div className="flex items-center justify-between border-b border-[#e5e5e2] px-5 py-3.5">
            <h2 className="font-55-roman text-sm tracking-[0.06em] text-[#202020] uppercase">
              Recent Projects &amp; Blogs
            </h2>
            <div className="flex items-center gap-3">
              <Link
                href="/admin/projects"
                className="font-55-roman text-xs text-[#6b1720] hover:underline"
              >
                Projects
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
          ) : data.projects.length === 0 && data.blogs.length === 0 ? (
            <p className="p-5 font-45-light text-sm text-[#626260]">No content yet.</p>
          ) : (
            <ul className="divide-y divide-[#e5e5e2]">
              {data.projects.slice(0, 3).map((proj) => (
                <li key={`p-${proj.id}`} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-55-roman text-sm text-[#202020]">
                      {typeof proj.title === "string" ? proj.title : "Untitled"}
                    </p>
                    <p className="font-45-light text-xs text-[#626260]">
                      Project{typeof proj.category === "string" ? ` · ${proj.category}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {typeof proj.status === "string" && <CmsStatusBadge status={proj.status} />}
                    <Link
                      href={`/admin/projects/${proj.id}/edit`}
                      className="border border-[#d6d6d2] px-2.5 py-1 font-55-roman text-[11px] text-[#202020] uppercase hover:border-[#202020]"
                    >
                      Edit
                    </Link>
                  </div>
                </li>
              ))}
              {data.blogs.slice(0, 2).map((blog) => (
                <li key={`b-${blog.id}`} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-55-roman text-sm text-[#202020]">
                      {typeof blog.title === "string" ? blog.title : "Untitled"}
                    </p>
                    <p className="font-45-light text-xs text-[#626260]">
                      Blog{typeof blog.category === "string" ? ` · ${blog.category}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {typeof blog.status === "string" && <CmsStatusBadge status={blog.status} />}
                    <Link
                      href={`/admin/blogs/${blog.id}/edit`}
                      className="border border-[#d6d6d2] px-2.5 py-1 font-55-roman text-[11px] text-[#202020] uppercase hover:border-[#202020]"
                    >
                      Edit
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
