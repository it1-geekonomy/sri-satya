export type AdminUser = {
  id: string;
  fullName: string;
  email: string;
  role: string;
};

export type LoginResponseData = {
  accessToken: string;
  tokenType: string;
  user: AdminUser;
};

const TOKEN_STORAGE_KEY = "sri_satya_admin_token";
const USER_STORAGE_KEY = "sri_satya_admin_user";

export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  return "http://localhost:6061/api";
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function getStoredUser(): AdminUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AdminUser;
  } catch {
    return null;
  }
}

export function saveAdminSession(data: LoginResponseData): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_STORAGE_KEY, data.accessToken);
  window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
}

export function clearAdminSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  window.localStorage.removeItem(USER_STORAGE_KEY);
  clearAdminMeCache();
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== "object") return fallback;
  const record = payload as { message?: unknown; error?: unknown };
  if (Array.isArray(record.message) && record.message.length > 0) {
    return String(record.message[0]);
  }
  if (typeof record.message === "string" && record.message.trim()) {
    return record.message;
  }
  if (typeof record.error === "string" && record.error.trim()) {
    return record.error;
  }
  return fallback;
}

export async function loginAdmin(
  email: string,
  password: string,
): Promise<LoginResponseData> {
  const response = await fetch(`${getApiBaseUrl()}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim(), password }),
  });

  const payload = (await response.json().catch(() => null)) as {
    data?: LoginResponseData;
  } | null;

  if (!response.ok || !payload?.data?.accessToken) {
    throw new Error(
      extractErrorMessage(payload, "Invalid email or password."),
    );
  }

  if (payload.data.user.role !== "ADMIN") {
    throw new Error("You do not have access to the admin CMS.");
  }

  return payload.data;
}

const ME_CACHE_MS = 15_000;

let meCache: { token: string; user: AdminUser; expiresAt: number } | null = null;
let inflightMe: { token: string; promise: Promise<AdminUser> } | null = null;

export async function fetchCurrentAdmin(token: string): Promise<AdminUser> {
  if (
    meCache &&
    meCache.token === token &&
    Date.now() < meCache.expiresAt
  ) {
    return meCache.user;
  }

  if (inflightMe?.token === token) {
    return inflightMe.promise;
  }

  const promise = (async (): Promise<AdminUser> => {
    const response = await fetch(`${getApiBaseUrl()}/auth/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const payload = (await response.json().catch(() => null)) as {
      data?: AdminUser;
    } | null;

    if (!response.ok || !payload?.data?.id) {
      throw new Error(
        extractErrorMessage(payload, "Session expired. Please sign in again."),
      );
    }

    if (payload.data.role !== "ADMIN") {
      throw new Error("You do not have access to the admin CMS.");
    }

    meCache = {
      token,
      user: payload.data,
      expiresAt: Date.now() + ME_CACHE_MS,
    };
    return payload.data;
  })();

  inflightMe = { token, promise };
  try {
    return await promise;
  } finally {
    if (inflightMe?.promise === promise) {
      inflightMe = null;
    }
  }
}

export function clearAdminMeCache(): void {
  meCache = null;
  inflightMe = null;
}
