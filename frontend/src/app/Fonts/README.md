# Fonts

Self-hosted font files loaded through `next/font/local` in `src/lib/fonts.ts`.

| Family | Files | Weights |
| --- | --- | --- |
| Helvetica Neue | `HelveticaNeue/*.woff2` | Light 300, Roman 400, Italic 400, Medium 500, Bold 700 |

Notes

- Files are subset to Latin + Latin-1 + common punctuation + ₹/€ and converted
  from the designer's `.otf`/`.ttf` to `.woff2` (~106 KB total vs ~2 MB).
- Helvetica Neue has **no Semibold (600)** — use Medium (500) or Bold (700).
- Need another weight (UltraLight, Thin, Heavy, Black, other italics)? Convert
  it from the designer's originals the same way and add it to `fonts.ts`.
- Don't import these files anywhere else — always go through `src/lib/fonts.ts`.
- Helvetica Neue is a commercial Linotype/Monotype font: make sure the client
  holds a web-font licence before production launch.
