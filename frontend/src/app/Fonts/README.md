# Fonts

Self-hosted font files loaded through `next/font/local` in `src/lib/fonts.ts`.

| Family | Files | Styles |
| --- | --- | --- |
| Helvetica Neue LT Std | `HelveticaNeueLTStd/*.woff2` | Full family, 50 styles — normal width (`font-primary`), Condensed (`font-condensed`), Extended (`font-extended`), 75 Bold Outline (`font-outline`). Weights: 2x 100 · 3x 200 · 4x 300 · 5x 400 · 6x 500 · 7x 700 · 8x 800 · 9x 900 · 107 950 |
| Switzer | `Switzer/*.woff2` | Regular 400, Medium 500 — navbar links (`text-1`, `font-switzer`) |
| Manrope | `Manrope/*.woff2` | Regular 400 — footer copyright (`caption-2`, `font-manrope`) |

Not included: **Helvetica Now Display** (used in Figma for section labels and
client tags). It is a paid Monotype font and no files were supplied; those
styles use Helvetica Neue LT Std Medium/Bold until the files arrive.

Notes

- Source: the designer's "Helvetica Neue LT Std" folder (same family name as in
  Figma), all 50 styles converted from `.otf` to `.woff2` (~790 KB in total, but
  fonts are not preloaded: browsers download only the styles a page uses).
- No Semibold (600) — use Medium (500) or Bold (700).
- No ₹ glyph in this family; ₹ renders in the fallback font.
- Don't import these files anywhere else — always go through `src/lib/fonts.ts`.
- Helvetica Neue is a commercial Linotype/Monotype font: make sure the client
  holds a web-font licence before production launch.

## Figma style classes

Every Helvetica Neue LT Std style has a class named exactly like the Figma
"Style" field — read it in Figma, write it in code:

| Figma Style | Class |
| --- | --- |
| 45 Light | `font-45-light` |
| 55 Roman | `font-55-roman` |
| 65 Medium | `font-65-medium` |
| 75 Bold | `font-75-bold` |
| 77 Bold Condensed | `font-77-bold-condensed` |
| 96 Black Italic | `font-96-black-italic` |

Rule: `font-` + the Figma style in lowercase, spaces → dashes. All 50 are in
`globals.css`. They set family, weight and italic only — size, line height and
letter spacing come from `<Typography>` or Tailwind classes.
