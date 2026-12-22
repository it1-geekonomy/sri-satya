import { API_BASE_URL } from "@/lib/api";

export { API_BASE_URL, getApiOrigin, resolveApiAssetUrl } from "@/lib/api";

export function getApiBaseUrl(): string {
  return API_BASE_URL;
}
