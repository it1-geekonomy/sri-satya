import type { Metadata } from "next";
import { Typography } from "@/shared/components/Typography";
import {
  MAX_VIEWPORT_PX,
  MIN_VIEWPORT_PX,
  TYPOGRAPHY_REGISTRY,
  TYPOGRAPHY_VARIANTS,
} from "@/lib/type-scale";
import { ViewportBadge } from "./ViewportBadge";

export const metadata: Metadata = {
  title: "Type scale",
  robots: { index: false, follow: false },
};

const SAMPLE = "The quick brown fox jumps over the lazy dog";

const FAMILIES = [
  { role: "primary", label: "Primary — headings", className: "font-primary" },
  { role: "secondary", label: "Secondary — body / UI", className: "font-secondary" },
] as const;

const WEIGHTS = [
  { value: 300, label: "Light" },
  { value: 400, label: "Roman" },
  { value: 500, label: "Medium" },
  { value: 700, label: "Bold" },
];

const formatLineHeight = (lh: readonly [number, number] | number) =>
  typeof lh === "number" ? `${lh}×` : `${lh[0]} → ${lh[1]}px`;

export default function FontsShowcasePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-16">
      <header className="mb-16 flex flex-col gap-3">
        <Typography variant="overline" className="text-foreground/60">
          Design system
        </Typography>
        <Typography variant="h1">Type scale</Typography>
        <Typography variant="body-lg" className="max-w-2xl text-foreground/70">
          Every <code className="font-mono text-[0.9em]">&lt;Typography /&gt;</code> variant, fluid between{" "}
          {MIN_VIEWPORT_PX}px and {MAX_VIEWPORT_PX}px viewports. Resize the window to see sizes interpolate.
        </Typography>
      </header>

      {/* Families */}
      <section className="mb-20">
        <Typography variant="h4" as="h2" className="mb-6">
          Font families
        </Typography>
        <div className="grid gap-6 md:grid-cols-2">
          {FAMILIES.map((family) => (
            <div key={family.role} className="rounded-xl border border-foreground/10 p-6">
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <Typography variant="label">{family.label}</Typography>
                <code className="font-mono text-xs text-foreground/50">{family.className}</code>
              </div>
              <p className={`${family.className} mb-4 text-5xl leading-none`}>Aa</p>
              <ul className="flex flex-col gap-2">
                {WEIGHTS.map((w) => (
                  <li key={w.value} className="flex items-baseline justify-between gap-4">
                    <span className={`${family.className} truncate text-lg`} style={{ fontWeight: w.value }}>
                      {SAMPLE}
                    </span>
                    <span className="shrink-0 font-mono text-xs text-foreground/50">
                      {w.label} {w.value}
                    </span>
                  </li>
                ))}
              </ul>
              <p className={`${family.className} mt-4 text-lg italic text-foreground/70`}>{SAMPLE} — Italic</p>
            </div>
          ))}
        </div>
      </section>

      {/* Variants */}
      <section>
        <Typography variant="h4" as="h2" className="mb-6">
          Variants
        </Typography>
        <div className="divide-y divide-foreground/10 border-y border-foreground/10">
          {TYPOGRAPHY_VARIANTS.map((variant) => {
            const { spec, css } = TYPOGRAPHY_REGISTRY[variant];
            return (
              <article key={variant} className="grid gap-4 py-8 lg:grid-cols-[16rem_1fr] lg:gap-10">
                <dl className="grid grid-cols-[auto_1fr] content-start gap-x-4 gap-y-1 font-mono text-xs">
                  <dt className="col-span-2 mb-2 text-sm font-bold">{variant}</dt>
                  <dt className="text-foreground/50">usage</dt>
                  <dd>{spec.usage}</dd>
                  <dt className="text-foreground/50">tag</dt>
                  <dd>&lt;{spec.tag}&gt;</dd>
                  <dt className="text-foreground/50">family</dt>
                  <dd>{spec.family}</dd>
                  <dt className="text-foreground/50">weight</dt>
                  <dd>{spec.weight}</dd>
                  <dt className="text-foreground/50">size</dt>
                  <dd>
                    {spec.size[0]} → {spec.size[1]}px
                  </dd>
                  <dt className="text-foreground/50">line-h</dt>
                  <dd>{formatLineHeight(spec.lineHeight)}</dd>
                  <dt className="text-foreground/50">tracking</dt>
                  <dd>{css.letterSpacing}</dd>
                  <dt className="col-span-2 mt-2 break-all text-foreground/40">{css.fontSize}</dt>
                </dl>
                <Typography variant={variant} as="div" className="min-w-0 break-words">
                  {SAMPLE}
                </Typography>
              </article>
            );
          })}
        </div>
      </section>

      <ViewportBadge />
    </div>
  );
}
