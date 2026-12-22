/** One block of article text, the same shape the blog and project detail pages already render. */
export type TextBlock = { type: "paragraph"; text: string } | { type: "heading"; level: 2 | 3; text: string };

/**
 * CMS rich text (HTML from the admin editor) → plain paragraph / heading blocks.
 * Only the words are kept, so the page keeps its own Figma typography and no outside HTML is put on the page.
 * Browser only (uses DOMParser).
 */
export function htmlToContent(html: string | null | undefined): TextBlock[] {
  if (!html?.trim()) return [];
  const body = new DOMParser().parseFromString(html, "text/html").body;
  const blocks: TextBlock[] = [];

  const text = (node: Node) => (node.textContent ?? "").replace(/\s+/g, " ").trim();
  const paragraph = (value: string) => value && blocks.push({ type: "paragraph", text: value });

  const walk = (parent: Node) => {
    parent.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) return paragraph(text(node));
      if (!(node instanceof HTMLElement)) return;
      const tag = node.tagName.toLowerCase();

      if (/^h[1-6]$/.test(tag)) {
        const value = text(node);
        if (value) blocks.push({ type: "heading", level: tag === "h1" || tag === "h2" ? 2 : 3, text: value });
      } else if (tag === "ul" || tag === "ol") {
        Array.from(node.children).forEach((item, index) =>
          paragraph(text(item) && `${tag === "ol" ? `${index + 1}.` : "•"} ${text(item)}`),
        );
      } else if (tag === "div" || tag === "section" || tag === "article") {
        walk(node);
      } else {
        paragraph(text(node)); // p, blockquote, pre, …
      }
    });
  };

  walk(body);
  return blocks;
}
