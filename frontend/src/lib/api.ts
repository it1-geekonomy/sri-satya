/**
 * Backend API base URL, e.g. http://localhost:6061/api.
 * Set NEXT_PUBLIC_API_URL in .env.local for other environments.
 */
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:6061/api").replace(/\/+$/, "");

/**
 * GET a public (no login) endpoint and return its `data` field.
 * Returns null if the API is down or answers with an error, so a page section can hide instead of crashing.
 */
export async function getPublic<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`);
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: T };
    return json.data ?? null;
  } catch {
    return null;
  }
}
