import sanitizeHtml from "sanitize-html";

export const COMPANY = "Sri Satya Constructions";

const TYPE_CANDIDATES = {
  privacy: ["privacy_policy"],
  terms: ["terms_and_conditions", "terms", "terms_conditions", "terms_of_service"],
} as const;

const TYPE_KEYWORD: Record<keyof typeof TYPE_CANDIDATES, string> = { privacy: "privacy", terms: "terms" };

export type LegalKind = keyof typeof TYPE_CANDIDATES;

export type CmsLegalDocument = {
  title: string;
  company: string;
  updatedAt?: string;
  html: string;
};

type RawDoc = Record<string, unknown>;
function getApiOrigin() {
  const origin = process.env.NEXT_PUBLIC_API_URL || `${window.location.protocol}//${window.location.hostname}:6061`;
  return origin.replace(/\/+$/, "").replace(/\/api$/, "");
}

function sanitizeContent(html: string) {
  return sanitizeHtml(html, {
    allowedTags: ["h2", "h3", "p", "br", "strong", "b", "em", "i", "u", "s", "ul", "ol", "li", "blockquote", "a"],
    allowedAttributes: { a: ["href", "target", "rel"] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    transformTags: { a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }, true) },
  });
}

function isPublished(doc: RawDoc) {
  const status = doc.status;
  if (status === undefined || status === null) return true;
  return String(status).toLowerCase() === "published";
}

function extractAllowedTypes(body: unknown): string[] {
  const message = (body as { message?: unknown } | null)?.message;
  const text = Array.isArray(message) ? message.join(" ") : String(message ?? "");
  const match = text.match(/following values?:\s*(.+)$/i);
  if (!match) return [];
  return match[1]
    .split(/,\s*/)
    .map((value) => value.trim().replace(/^['"]|['"]$/g, ""))
    .filter(Boolean);
}

export async function fetchLegalDocument(kind: LegalKind, signal?: AbortSignal): Promise<CmsLegalDocument | null> {
  const origin = getApiOrigin();
  const queue: string[] = [...TYPE_CANDIDATES[kind]];
  const tried = new Set<string>();

  while (queue.length > 0) {
    const type = queue.shift() as string;
    if (tried.has(type)) continue;
    tried.add(type);

    const url = `${origin}/api/legal-documents/public/${encodeURIComponent(type)}`;
    try {
      const response = await fetch(url, { signal, headers: { Accept: "application/json" } });

      if (!response.ok) {
        console.warn(`[legal] ${url} → HTTP ${response.status}`);
        if (response.status === 400) {
          const body = await response.json().catch(() => null);
          const allowed = extractAllowedTypes(body).filter((value) => value.toLowerCase().includes(TYPE_KEYWORD[kind]));
          queue.unshift(...allowed);
        }
        continue;
      }

      const json = await response.json();
      const doc = (json?.data ?? json) as RawDoc | null;
      const content = doc?.content ?? doc?.body;
      if (!doc || typeof content !== "string" || !content.trim() || !isPublished(doc)) continue;

      return {
        title: String(doc.title ?? ""),
        company: COMPANY,
        updatedAt: String(doc.updatedAt ?? doc.updated_at ?? doc.createdAt ?? "") || undefined,
        html: sanitizeContent(content),
      };
    } catch (error) {
      if ((error as Error).name === "AbortError") throw error;
      console.warn(`[legal] ${url} → request failed:`, (error as Error).message);
    }
  }
  return null;
}