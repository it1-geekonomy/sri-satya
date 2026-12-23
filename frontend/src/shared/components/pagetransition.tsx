"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

type Dir = "left" | "right" | "center";

const EASE = "cubic-bezier(.22,1,.36,1)";
const DIST = 100;
const RISE = 40;
const IN_MS = 650;
const OUT_MS = 350;
const LATE_MS = 1500;
const HIDE_MS = 500;
const SMALL_SCREEN_PX = 1024;
const MOBILE_PX = 640;

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const SKIP = new Set(["SCRIPT", "STYLE", "TEMPLATE", "NOSCRIPT"]);
const LEAF = new Set(["IMG", "SVG", "VIDEO", "CANVAS", "PICTURE", "IFRAME", "INPUT", "TEXTAREA", "SELECT", "HR"]);
const INLINE = "a,span,strong,em,b,i,u,s,small,code,br,sup,sub,mark,abbr,label,time";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getRoot = () => document.querySelector("main") ?? document.body;

const inView = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight;
};

const inlineOnly = (el: Element) => !el.querySelector(`*:not(${INLINE})`);

// A list item that shows a bullet or number
const isBullet = (cs: CSSStyleDeclaration) => cs.display === "list-item" && cs.listStyleType !== "none";

function hasBox(cs: CSSStyleDeclaration) {
  const bg = cs.backgroundColor;
  if (bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") return true;
  if (cs.backgroundImage !== "none" || cs.boxShadow !== "none") return true;
  return ["top", "right", "bottom", "left"].some(
    (s) =>
      parseFloat(cs.getPropertyValue(`border-${s}-width`)) > 0 &&
      cs.getPropertyValue(`border-${s}-style`) !== "none"
  );
}

function collect(root: Element, out: Element[] = []) {
  const vw = window.innerWidth;

  for (const el of Array.from(root.children)) {
    const tag = el.tagName.toUpperCase();
    if (SKIP.has(tag) || el.hasAttribute("data-no-anim")) continue;

    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.position === "fixed" || cs.visibility === "hidden") continue;

    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;

    const box = hasBox(cs);
    const hasContent = el.children.length > 0 || !!el.textContent?.trim();

    if (LEAF.has(tag)) out.push(el);
    else if (!hasContent && !box) continue;
    // Animate the whole item, so the bullet moves with its text
    else if (isBullet(cs)) out.push(el);
    else if (inlineOnly(el)) out.push(el);
    else if (box && r.width < vw * 0.7) out.push(el);
    else collect(el, out);
  }
  return out;
}

const nearMid = (r: DOMRect, vw: number, tol = 0.1) =>
  Math.abs((r.left + r.width / 2) / vw - 0.5) < tol;

function centeredByLayout(el: Element): boolean {
  const vw = window.innerWidth;
  let n: Element = el;

  for (let depth = 0; depth < 8; depth++) {
    const p = n.parentElement;
    if (!p || p === document.body || p === document.documentElement) return false;

    const pcs = getComputedStyle(p);
    const ncs = getComputedStyle(n);
    const rn = n.getBoundingClientRect();
    const rp = p.getBoundingClientRect();

    if (pcs.display.includes("flex")) {
      if (pcs.flexDirection.startsWith("column")) {
        const align = ncs.alignSelf !== "auto" ? ncs.alignSelf : pcs.alignItems;
        if (align === "center" && nearMid(rn, vw)) return true;
      } else if (
        ["center", "space-around", "space-evenly"].includes(pcs.justifyContent) &&
        rn.width < rp.width * 0.95 &&
        nearMid(rp, vw)
      ) {
        return true;
      }
    } else if (pcs.display.includes("grid")) {
      if (pcs.gridTemplateColumns.trim().split(/\s+/).length === 1) {
        const justify = ncs.justifySelf !== "auto" ? ncs.justifySelf : pcs.justifyItems;
        if (justify === "center" && nearMid(rn, vw)) return true;
      }
    } else {
      const left = rn.left - rp.left;
      const right = rp.right - rn.right;
      if (left > 4 && Math.abs(left - right) < 3 && nearMid(rn, vw)) return true;
    }

    if (rn.width > vw * 0.7) return false;
    n = p;
  }
  return false;
}

function dirOf(el: Element): Dir {
  const vw = window.innerWidth;

  if (vw < MOBILE_PX) return "center";

  const cs = getComputedStyle(el);
  const tag = el.tagName.toUpperCase();
  const bullet = isBullet(cs);
  const isText = bullet || (!LEAF.has(tag) && inlineOnly(el) && !hasBox(cs));

  if (vw < SMALL_SCREEN_PX && centeredByLayout(el)) return "center";

  // Bullets take their direction from the list, so all items move the same way
  let r = ((bullet && el.parentElement) || el).getBoundingClientRect();
  if (isText && !bullet) {
    const range = document.createRange();
    range.selectNodeContents(el);
    const tr = range.getBoundingClientRect();
    if (tr.width > 0) r = tr;
  }

  if (r.width > vw * 0.55) {
    if (!isText) return "center";
    const a = cs.textAlign;
    if (a === "center") return "center";
    return a === "right" || a === "end" ? "right" : "left";
  }

  const cx = (r.left + r.width / 2) / vw;
  return cx < 0.4 ? "left" : cx > 0.6 ? "right" : "center";
}

function frames(dir: Dir, leaving: boolean): Keyframe[] {
  const off =
    dir === "left" ? `${-DIST}px 0px` : dir === "right" ? `${DIST}px 0px` : `0px ${RISE}px`;
  const hidden = { opacity: 0, translate: off };
  const shown = { opacity: 1, translate: "0px 0px" };
  return leaving ? [shown, hidden] : [hidden, shown];
}

let isFirstMount = true;
let shouldScrollTop = false;

export default function PageTransition() {
  const pathname = usePathname();
  const router = useRouter();

  useIsoLayoutEffect(() => {
    document.documentElement.setAttribute("data-pt", "1");

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const wasFirst = isFirstMount;
    isFirstMount = false;
    if ((shouldScrollTop || wasFirst) && !window.location.hash) {
      shouldScrollTop = false;
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
    if (wasFirst && performance.now() > HIDE_MS + 150) return;

    const root = getRoot();
    const seen = new WeakSet<Element>();
    const waiting = new Map<Element, Animation>();
    let stagger = 0;

    const start = (anim: Animation, delay: number) => {
      anim.effect?.updateTiming({ delay });
      anim.onfinish = () => anim.cancel();
      anim.play();
    };

    const io = new IntersectionObserver(
      (entries) => {
        let i = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const anim = waiting.get(entry.target);
          if (!anim) continue;
          io.unobserve(entry.target);
          waiting.delete(entry.target);
          start(anim, Math.min(i++ * 60, 240));
        }
      },
      { threshold: 0, rootMargin: "0px 0px -8% 0px" }
    );

    const scan = () => {
      try {
        if (reduced()) return;
        for (const el of collect(root)) {
          if (seen.has(el)) continue;
          seen.add(el);

          const anim = el.animate(frames(dirOf(el), false), {
            duration: IN_MS,
            easing: EASE,
            fill: "both",
          });
          anim.pause();
          if (inView(el)) {
            start(anim, Math.min(stagger++ * 40, 240));
          } else {
            waiting.set(el, anim);
            io.observe(el);
          }
        }
      } catch (err) {
        console.warn("[PageTransition] skipped:", err);
      }
    };

    scan();

    // Safety net: start anything that is on screen but still hidden
    const catchUp = () => {
      waiting.forEach((anim, el) => {
        if (!inView(el)) return;
        io.unobserve(el);
        waiting.delete(el);
        start(anim, 0);
      });
    };

    let idle: ReturnType<typeof setTimeout>;
    const later = () => {
      clearTimeout(idle);
      idle = setTimeout(catchUp, 200);
    };

    // After a width change (Inspect, rotation), measure the slide direction again
    let width = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth !== width) {
        width = window.innerWidth;
        waiting.forEach((anim, el) => {
          anim.cancel(); // puts the element back in place so it measures correctly
          (anim.effect as KeyframeEffect).setKeyframes(frames(dirOf(el), false));
          anim.pause(); // hidden again, waiting for its turn
        });
      }
      later();
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", later, { capture: true, passive: true });

    const mo = new MutationObserver(scan);
    mo.observe(root, { childList: true, subtree: true });
    const timer = setTimeout(() => {
      mo.disconnect();
      catchUp();
    }, LATE_MS);

    return () => {
      mo.disconnect();
      io.disconnect();
      clearTimeout(timer);
      clearTimeout(idle);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", later, { capture: true });
      waiting.forEach((anim) => anim.cancel());
    };
  }, [pathname]);

  useEffect(() => {
    let busy = false;

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const a = (e.target as Element).closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;

      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return;

      e.preventDefault();
      e.stopPropagation();
      if (busy) return;
      busy = true;

      const skip = reduced();
      if (!skip) {
        try {
          for (const el of collect(getRoot())) {
            if (!inView(el)) continue;
            el.animate(frames(dirOf(el), true), {
              duration: OUT_MS,
              easing: "ease-in",
              fill: "forwards",
            });
          }
        } catch (err) {
          console.warn("[PageTransition] exit skipped:", err);
        }
      }

      setTimeout(() => {
        shouldScrollTop = !url.hash;
        router.push(url.pathname + url.search + url.hash);
        busy = false;
      }, skip ? 0 : OUT_MS);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return (
    <style>{`
      html:not([data-pt]) main { opacity: 0; animation: pt-failsafe 0s ${HIDE_MS}ms forwards; }
      @keyframes pt-failsafe { to { opacity: 1; } }
    `}</style>
  );
}