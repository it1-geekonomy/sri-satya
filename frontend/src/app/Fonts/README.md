# Fonts

Self-hosted font files loaded through `next/font/local` in `src/lib/fonts.ts`.

| Family | Files | Styles |
| --- | --- | --- |
| Helvetica Neue LT Std | `HelveticaNeue/*.woff2` | 45 Light 300, 55 Roman 400, 56 Italic 400, 65 Medium 500, 75 Bold 700 |

Notes

- Source: the designer's "Helvetica Neue LT Std" folder (same family name as in
  Figma), converted from `.otf` to `.woff2` (~79 KB total).
- No Semibold (600) — use Medium (500) or Bold (700).
- No ₹ glyph in this family; ₹ renders in the fallback font.
- Need another cut (Ultra Light, Thin, Heavy, Black, Condensed, Extended)?
  Convert it from the designer's originals and add it to `fonts.ts`.
- Don't import these files anywhere else — always go through `src/lib/fonts.ts`.
- Helvetica Neue is a commercial Linotype/Monotype font: make sure the client
  holds a web-font licence before production launch.
