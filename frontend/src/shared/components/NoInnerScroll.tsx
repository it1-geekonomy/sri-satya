"use client";

import { useEffect } from "react";

// Areas that are allowed to scroll. Add data-keep-scroll to any other box that should.
const KEEP = "nav, header, textarea, pre, table, [role='dialog'], [role='listbox'], [data-keep-scroll]";

/** Below 1024px, lets content boxes grow to full height instead of scrolling inside. */
export default function NoInnerScroll() {
  useEffect(() => {
    let frame = 0;

    const fix = () => {
      if (window.innerWidth >= 1024) return;

      document.querySelectorAll<HTMLElement>("body *").forEach((el) => {
        if (el.closest(KEEP)) return;
        if (el.scrollHeight <= el.clientHeight + 1) return;
        if (el.scrollWidth > el.clientWidth + 1) return; // leave sideways sliders alone
        if (!/auto|scroll/.test(getComputedStyle(el).overflowY)) return;

        el.style.setProperty("overflow", "visible", "important");
        el.style.setProperty("height", "auto", "important");
        el.style.setProperty("max-height", "none", "important");

        if (process.env.NODE_ENV === "development") {
          console.log("Inner scroll removed from:", el);
        }
      });
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fix);
    };

    // Run now, and again when pages change, data loads or animations finish
    const events = ["resize", "load", "transitionend", "animationend", "scroll"];
    events.forEach((name) => window.addEventListener(name, schedule, true));
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      events.forEach((name) => window.removeEventListener(name, schedule, true));
    };
  }, []);

  return null;
}