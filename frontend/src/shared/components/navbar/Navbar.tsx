"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOGO, SCROLL, SERVICE_ITEMS, type NavItem } from "@/shared/constants/navbar";
import { getServicesDropdown } from "@/domains/services/api";
import { useApiData } from "@/lib/useApiData";
import { CtaButton, NO_MOTION } from "./NavbarShared";
import { DesktopNav } from "./NavbarDesktop";
import { MenuToggle, MobileMenu, useMobileMenu } from "./NavbarMobile";

/* ───────────────────────────── Hooks ───────────────────────────── */

function useHideOnScroll(): boolean {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = Math.max(window.scrollY, 0); // iOS rubber-banding can report negative values
      const diff = y - lastY;

      if (y < SCROLL.hideAfter) {
        setHidden(false);
        lastY = y;
        return;
      }
      if (Math.abs(diff) < SCROLL.delta) return;

      setHidden(diff > 0);
      lastY = y;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return hidden;
}

/* ───────────────────────────── Navbar ───────────────────────────── */

export default function Navbar() {
  const pathname = usePathname();
  const scrolledDown = useHideOnScroll();
  const { open, toggle, close } = useMobileMenu(pathname);
  const apiServices = useApiData(getServicesDropdown);
  const serviceItems: readonly NavItem[] =
    apiServices && apiServices.length > 0
      ? apiServices.map((service) => ({
          label: service.serviceName || service.title,
          href: `/services/${encodeURIComponent(service.slug)}`,
        }))
      : SERVICE_ITEMS;

  const hidden = scrolledDown && !open;

  return (
    <header
      className={`sticky top-0 z-50 w-full bg-white font-[family-name:var(--ff-helvetica-neue)] [--navbar-h:68px] transition-transform duration-300 ease-out lg:[--navbar-h:80px] xl:[--navbar-h:93px] ${NO_MOTION} ${
        hidden ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="flex h-[var(--navbar-h)] items-center justify-between gap-3 px-5 sm:px-8 lg:px-4 xl:gap-4 xl:px-10 2xl:px-20">
        <Link href="/" aria-label={`${LOGO.alt} – Home`} className="flex shrink-0 items-center">
          <Image
            src={LOGO.src}
            alt={LOGO.alt}
            width={LOGO.width}
            height={LOGO.height}
            priority
            className="h-10 w-auto sm:h-12 lg:h-9 xl:h-12 2xl:h-16"
          />
        </Link>

        {/* Desktop (lg+) */}
        <DesktopNav pathname={pathname} serviceItems={serviceItems} />

        {/* Header CTA: visible from md; ml-auto keeps it beside the hamburger until the nav appears at lg */}
        <div className="ml-auto hidden shrink-0 md:block lg:ml-0">
          <CtaButton />
        </div>

        {/* Mobile / tablet (< lg) */}
        <MenuToggle open={open} onToggle={toggle} />
      </div>

      <MobileMenu open={open} pathname={pathname} onNavigate={close} serviceItems={serviceItems} />
    </header>
  );
}