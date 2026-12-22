const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:6061").replace(/\/$/, "");

export interface HomeBannerSlide {
  id: string;
  src: string;
}

/** One item of GET /api/home-banners/public -> { statusCode, data: HomeBannerApiItem[] } */
interface HomeBannerApiItem {
  id: string;
  bannerImageUrl: string | null;
  displayOrder: number;
  status: string; // "published"
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

/** Turns "/uploads/a.jpg" into "http://localhost:6061/uploads/a.jpg". Absolute URLs (R2 / CDN) are kept. */
function resolveUrl(url: string): string {
  if (/^(https?:)?\/\//i.test(url) || url.startsWith("data:")) return url;
  return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

export async function fetchHomeBanners(signal?: AbortSignal): Promise<HomeBannerSlide[]> {
  const res = await fetch(`${API_BASE_URL}/api/home-banners/public`, {
    method: "GET",
    headers: { accept: "application/json" },
    cache: "no-store",
    signal,
  });

  if (!res.ok) throw new Error(`Home banners request failed (${res.status})`);

  const body = (await res.json()) as { data?: HomeBannerApiItem[] };
  if (!Array.isArray(body?.data)) return [];

  return body.data
    .filter((item) => item && !item.deletedAt && typeof item.bannerImageUrl === "string" && item.bannerImageUrl.trim())
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
    .map((item) => ({ id: item.id, src: resolveUrl((item.bannerImageUrl as string).trim()) }));
}