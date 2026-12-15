"use client";

import { createContext, useContext } from "react";

type AdminMobileNavContextValue = {
  open: boolean;
  toggle: () => void;
  close: () => void;
  /** Fixed left rail (desktop) vs top sheet menu (mobile / narrow content). */
  useDesktopRail: boolean;
};

export const AdminMobileNavContext = createContext<AdminMobileNavContextValue | null>(
  null,
);

export function useAdminMobileNav() {
  return useContext(AdminMobileNavContext);
}