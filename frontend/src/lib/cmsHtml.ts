import sanitizeHtml from "sanitize-html";

const ALLOWED_TAGS = [
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "strike",
  "ul",
  "ol",
  "li",
  "blockquote",
  "a",
  "table",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
  "caption",
  "colgroup",
  "col",
  "hr",
  "pre",
  "code",
  "span",
  "div",
];

/** Shared styles for CMS HTML on admin previews and public pages. */
export const CMS_RICH_CONTENT_CLASS = [
  "cms-rich-content max-w-full min-w-0 wrap-break-word",
  "[&_h1]:mt-4 [&_h1]:mb-2 [&_h1]:font-55-roman [&_h1]:text-xl",
  "[&_h2]:mt-3 [&_h2]:mb-1.5 [&_h2]:font-55-roman [&_h2]:text-lg",
  "[&_h3]:mt-2.5 [&_h3]:mb-1 [&_h3]:font-55-roman [&_h3]:text-base",
  "[&_h4]:mt-2 [&_h4]:mb-1 [&_h4]:font-55-roman [&_h4]:text-sm",
  "[&_h5]:mt-2 [&_h5]:mb-1 [&_h5]:font-55-roman [&_h5]:text-sm",
  "[&_h6]:mt-2 [&_h6]:mb-1 [&_h6]:font-55-roman [&_h6]:text-sm",
  "[&_p]:mb-2",
  "[&_ul]:mb-2 [&_ul]:list-disc [&_ul]:pl-5",
  "[&_ol]:mb-2 [&_ol]:list-decimal [&_ol]:pl-5",
  "[&_li+li]:mt-1",
  "[&_blockquote]:my-2 [&_blockquote]:border-l-2 [&_blockquote]:border-[#6b1720] [&_blockquote]:pl-3 [&_blockquote]:italic",
  "[&_a]:text-[#6b1720] [&_a]:underline",
  "[&_table]:w-full [&_table]:min-w-[28rem] [&_table]:border-collapse [&_table]:text-left",
  "[&_th]:border [&_th]:border-[#d6d6d2] [&_th]:bg-[#fafaf9] [&_th]:px-2.5 [&_th]:py-2 [&_th]:align-top [&_th]:font-55-roman",
  "[&_td]:border [&_td]:border-[#d6d6d2] [&_td]:px-2.5 [&_td]:py-2 [&_td]:align-top",
  "[&_caption]:mb-1 [&_caption]:text-left [&_caption]:font-55-roman",
  "[&_hr]:my-3 [&_hr]:border-[#d6d6d2]",
  "[&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:bg-[#fafaf9] [&_pre]:p-2",
].join(" ");

/** Keep pasted CMS HTML safe while preserving tables, lists, headings, and links. */
export function sanitizeCmsHtml(html: string | null | undefined): string {
  if (!html?.trim()) return "";
  const clean = sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "name", "target", "rel", "title"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan"],
      col: ["span"],
      "*": ["style"],
    },
    allowedStyles: {
      "*": {
        "text-align": [/^left$/, /^right$/, /^center$/, /^justify$/],
      },
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }, true),
    },
  });
  return clean.replace(
    /<table\b[^>]*>[\s\S]*?<\/table>/gi,
    (tableHtml) => `<div class="my-3 max-w-full overflow-x-auto">${tableHtml}</div>`,
  );
}
