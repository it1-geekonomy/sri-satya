"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  clearAdminSession,
  fetchCurrentAdmin,
  getStoredToken,
  getStoredUser,
  saveAdminSession,
  type AdminUser,
  type LoginResponseData,
} from "./auth";

const LOGIN_PATH = "/admin/login";

type AdminAuthContextValue = {
  user: AdminUser | null;
  token: string | null;
  loading: boolean;
  setSession: (data: LoginResponseData) => void;
  signOut: () => void;
  getToken: () => string | null;
};

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const signOut = useCallback(() => {
    clearAdminSession();
    setUser(null);
    setToken(null);
    router.replace(LOGIN_PATH);
  }, [router]);

  const setSession = useCallback((data: LoginResponseData) => {
    saveAdminSession(data);
    setToken(data.accessToken);
    setUser(data.user);
  }, []);

  useEffect(() => {
    const storedToken = getStoredToken();
    if (!storedToken) {
      setLoading(false);
      router.replace(LOGIN_PATH);
      return;
    }

    const cachedUser = getStoredUser();
    if (cachedUser) {
      setUser(cachedUser);
      setToken(storedToken);
    }

    let cancelled = false;

    fetchCurrentAdmin(storedToken)
      .then((verified) => {
        if (cancelled) return;
        if (verified.role !== "ADMIN") {
          clearAdminSession();
          setUser(null);
          setToken(null);
          router.replace(LOGIN_PATH);
          return;
        }
        setUser(verified);
        setToken(storedToken);
      })
      .catch(() => {
        if (cancelled) return;
        clearAdminSession();
        setUser(null);
        setToken(null);
        router.replace(LOGIN_PATH);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [router]);

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      user,
      token,
      loading,
      setSession,
      signOut,
      getToken: () => token ?? getStoredToken(),
    }),
    [user, token, loading, setSession, signOut],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return ctx;
}