import { getApiBaseUrl } from "./auth";
import { cmsList, type CmsRecord } from "./cms-api";

export type DashboardStatusBreakdown = {
  published: number;
  draft: number;
  archived: number;
  total: number;
};

export type DashboardOverview = {
  counts: {
    projects: number;
    blogs: number;
    services: number;
    clients: number;
    enquiries: number;
  };
  contentStatus: {
    projects: DashboardStatusBreakdown;
    blogs: DashboardStatusBreakdown;
    services: DashboardStatusBreakdown;
  };
  enquiriesLastSixMonths: Array<{ month: string; count: number }>;
  projectsByCategory: Array<{ name: string; count: number }>;
  recentEnquiries: Array<{
    id: string;
    fullName: string;
    email: string;
    createdAt: string;
  }>;
  recentProjects: Array<{
    id: string;
    title: string;
    category: string;
    status: string;
  }>;
  recentBlogs: Array<{
    id: string;
    title: string;
    category: string;
    status: string;
  }>;
  recentServices: Array<{
    id: string;
    serviceName: string;
    title: string;
    status: string;
  }>;
};

type BackendDashboardData = {
  counts: {
    projects: number;
    blogs: number;
    leadsContact: number;
    clients: number;
  };
  monthlyLeads: Array<{ key: string; label: string; count: number }>;
  projectStatus: DashboardStatusBreakdown;
  blogStatus: DashboardStatusBreakdown;
  projectCategories: Array<{ name: string; count: number }>;
  recentLeads: Array<{
    id: string;
    fullName: string;
    email: string;
    createdAt: string;
  }>;
  recentProjects: Array<{
    id: string;
    title: string;
    category: string;
    status: string;
  }>;
  recentBlogs: Array<{
    id: string;
    title: string;
    category: string;
    status: string;
  }>;
};

const CACHE_MS = 15_000;
const emptyStatus: DashboardStatusBreakdown = {
  published: 0,
  draft: 0,
  archived: 0,
  total: 0,
};

let cached: { data: DashboardOverview; expiresAt: number } | null = null;
let inflight: Promise<DashboardOverview> | null = null;

function extractError(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== "object") return fallback;
  const record = payload as { message?: unknown };
  if (Array.isArray(record.message) && record.message.length > 0) {
    return String(record.message[0]);
  }
  if (typeof record.message === "string" && record.message.trim()) {
    return record.message;
  }
  return fallback;
}

function countByStatus(records: CmsRecord[]): DashboardStatusBreakdown {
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

function recordTime(value: unknown): number {
  if (value instanceof Date) return value.getTime();
  if (typeof value !== "string") return 0;
  const t = new Date(value).getTime();
  return Number.isNaN(t) ? 0 : t;
}

function mapServicesSlice(services: CmsRecord[], servicesTotal: number): {
  count: number;
  status: DashboardStatusBreakdown;
  recent: DashboardOverview["recentServices"];
} {
  const recent = [...services]
    .sort((a, b) => recordTime(b.updatedAt) - recordTime(a.updatedAt))
    .slice(0, 2)
    .map((s) => ({
      id: String(s.id),
      serviceName:
        typeof s.serviceName === "string" ? s.serviceName : "Untitled service",
      title: typeof s.title === "string" ? s.title : "",
      status: typeof s.status === "string" ? s.status : "draft",
    }));

  return {
    count: servicesTotal,
    status: countByStatus(services),
    recent,
  };
}

function normalizeDashboard(
  data: BackendDashboardData,
  services: { items: CmsRecord[]; total: number },
): DashboardOverview {
  const servicesSlice = mapServicesSlice(services.items, services.total);

  return {
    counts: {
      projects: data.counts.projects,
      blogs: data.counts.blogs,
      services: servicesSlice.count,
      clients: data.counts.clients,
      enquiries: data.counts.leadsContact,
    },
    contentStatus: {
      projects: data.projectStatus,
      blogs: data.blogStatus,
      services: servicesSlice.status,
    },
    enquiriesLastSixMonths: data.monthlyLeads.map((row) => ({
      month: row.key,
      count: row.count,
    })),
    projectsByCategory: data.projectCategories,
    recentEnquiries: data.recentLeads.map((lead) => ({
      id: lead.id,
      fullName: lead.fullName,
      email: lead.email,
      createdAt: String(lead.createdAt ?? ""),
    })),
    recentProjects: data.recentProjects,
    recentBlogs: data.recentBlogs,
    recentServices: servicesSlice.recent,
  };
}

/** Admin dashboard via `GET /api/dashboard` (+ services list until API includes services). */
export async function fetchDashboardOverview(token: string): Promise<DashboardOverview> {
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }
  if (cached) cached = null;
  if (inflight) return inflight;

  inflight = (async () => {
    const [dashboardRes, servicesRes] = await Promise.all([
      fetch(`${getApiBaseUrl()}/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }),
      cmsList("/services", token, { limit: 100 }).catch(() => ({
        items: [] as CmsRecord[],
        meta: { total: 0, page: 1, limit: 100, totalPages: 1 },
      })),
    ]);

    const payload = (await dashboardRes.json().catch(() => null)) as {
      data?: BackendDashboardData;
    } | null;

    if (!dashboardRes.ok) {
      throw new Error(extractError(payload, "Failed to load dashboard."));
    }
    if (!payload?.data) {
      throw new Error("Invalid dashboard response.");
    }

    const overview = normalizeDashboard(payload.data, {
      items: servicesRes.items,
      total: servicesRes.meta.total,
    });
    cached = { data: overview, expiresAt: Date.now() + CACHE_MS };
    return overview;
  })();

  try {
    return await inflight;
  } finally {
    inflight = null;
  }
}

export function clearDashboardCache(): void {
  cached = null;
  inflight = null;
}