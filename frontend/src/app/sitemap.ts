import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { getPublic, getPublicPage } from "@/lib/api";
import { STATIC_PAGE_SEO } from "@/shared/constants/seo";
import type { ProjectApiItem } from "@/domains/projects/types";
import type { BlogApiItem } from "@/domains/blogs/types";
import type { ApiServiceDropdownItem } from "@/domains/services/api";

function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.SITE_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/api\/?$/, "") ||
    "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

async function getAllSlugs<T extends { slug: string }>(endpoint: string): Promise<string[]> {
  "use cache";
  cacheLife("minutes");

  const slugs: string[] = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const res = await getPublicPage<T>(`${endpoint}?page=${page}&limit=50`);
    if (!res) break;
    for (const item of res.data) {
      if (item.slug) slugs.push(item.slug);
    }
    totalPages = res.meta.totalPages;
    page += 1;
  }

  return slugs;
}

async function getServiceSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("minutes");

  const items = await getPublic<ApiServiceDropdownItem[]>("/services/public");
  return (items ?? [])
    .map((item) => item.slug?.trim())
    .filter((slug): slug is string => Boolean(slug));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();

  const staticRoutes: MetadataRoute.Sitemap = [
    ...Object.values(STATIC_PAGE_SEO).map((entry) => ({
      url: `${siteUrl}${entry.path === "/" ? "" : entry.path}`,
      changeFrequency: "weekly" as const,
      priority: entry.path === "/" ? 1 : 0.8,
    })),
  ];

  const [serviceSlugs, projectSlugs, blogSlugs] = await Promise.all([
    getServiceSlugs(),
    getAllSlugs<ProjectApiItem>("/projects/public"),
    getAllSlugs<BlogApiItem>("/blogs/public"),
  ]);

  const serviceRoutes: MetadataRoute.Sitemap = serviceSlugs.map((slug) => ({
    url: `${siteUrl}/services/${slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const projectRoutes: MetadataRoute.Sitemap = projectSlugs.map((slug) => ({
    url: `${siteUrl}/our-projects/${slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const blogRoutes: MetadataRoute.Sitemap = blogSlugs.map((slug) => ({
    url: `${siteUrl}/blogs/${slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...serviceRoutes, ...projectRoutes, ...blogRoutes];
}
