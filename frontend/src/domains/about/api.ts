import { cacheLife } from "next/cache";
import { getPublic } from "@/lib/api";
import type { Leader, TeamApiItem } from "./types";

/**
 * Published leaders from the CMS (admin → Teams), already sorted by display order.
 * Cached for a few minutes, so admin changes show up shortly without a redeploy.
 * Empty list if the API is down.
 */
export async function getLeaders(): Promise<Leader[]> {
  "use cache";
  cacheLife("minutes");

  const team = await getPublic<TeamApiItem[]>("/teams/public");
  return (team ?? []).map((member) => ({
    id: member.id,
    name: member.fullName,
    role: member.designation,
    image: member.teamImageUrl,
  }));
}
