import { cn } from "@/lib/cn";
import { CMS_RICH_CONTENT_CLASS, sanitizeCmsHtml } from "@/lib/cmsHtml";

type CmsRichContentProps = {
  html: string | null | undefined;
  className?: string;
};

/** Renders sanitized CMS rich text, including pasted tables and formatting. */
export function CmsRichContent({ html, className }: CmsRichContentProps) {
  const clean = sanitizeCmsHtml(html);
  if (!clean) return null;
  return (
    <div
      className={cn(CMS_RICH_CONTENT_CLASS, className)}
      dangerouslySetInnerHTML={{ __html: clean }}
    />
  );
}
