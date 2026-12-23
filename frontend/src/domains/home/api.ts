import { cacheLife } from "next/cache";
import { getPublic, resolveApiAssetUrl } from "@/lib/api";
import type { HomeBannerSlide } from "@/lib/api/homeBanners";

interface HomeBannerApiItem {
  id: string;
  bannerImageUrl: string | null;
  displayOrder: number;
  deletedAt: string | null;
}

/**
 * Published home banners from the CMS, cached for a few minutes so the hero LCP image
 * is present in the initial server HTML instead of waiting for client hydration.
 */
export async function getHomeBanners(): Promise<HomeBannerSlide[]> {
  "use cache";
  cacheLife("minutes");

  const items = await getPublic<HomeBannerApiItem[]>("/home-banners/public");
  return (items ?? [])
    .filter((item) => item && !item.deletedAt && typeof item.bannerImageUrl === "string" && item.bannerImageUrl.trim())
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
    .map((item) => ({
      id: item.id,
      src: resolveApiAssetUrl((item.bannerImageUrl as string).trim()),
    }));
}
