const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:6061").replace(/\/$/, "");

/** A home stat, ready for the counter. `value` is null when the text can't be counted up (e.g. "24/7", "1,000+"). */
export interface HomeStat {
  id: string;
  raw: string; // text exactly as typed in the CMS, e.g. "05+"
  prefix: string; // text before the number, e.g. "$"
  value: number | null; // number to count up to, e.g. 5
  minDigits: number; // digits to show, keeps the leading zero: "05" -> 2
  suffix: string; // text after the number, e.g. "+" or "%"
  label: string;
}

// Field names tried (in order). Locked to the CMS form: Stat Value, Label, Display Order.
const VALUE_KEYS = ["statValue", "value", "stat", "number", "count"] as const;
const LABEL_KEYS = ["label", "title", "name"] as const;
const ORDER_KEYS = ["displayOrder", "order", "sortOrder"] as const;

type RawStat = Record<string, unknown>;

function pickString(item: RawStat, keys: readonly string[]): string {
  for (const key of keys) {
    const value = item[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
  }
  return "";
}

function pickOrder(item: RawStat): number {
  for (const key of ORDER_KEYS) {
    const value = item[key];
    if (typeof value === "number") return value;
    if (typeof value === "string" && value.trim() !== "" && !Number.isNaN(Number(value))) {
      return Number(value);
    }
  }
  return 0;
}

/**
 * "05+"  -> prefix "",  value 5,   minDigits 2, suffix "+"
 * "100%" -> prefix "",  value 100, minDigits 3, suffix "%"
 * Only text with exactly ONE run of digits is counted up; anything else ("24/7", "1,000+", "4.5+")
 * is shown as typed, so it is never displayed wrongly.
 */
function parseStat(id: string, raw: string, label: string): HomeStat {
  const match = raw.match(/^(\D*)(\d+)(\D*)$/);

  if (!match) {
    return { id, raw, prefix: "", value: null, minDigits: 0, suffix: "", label };
  }

  const [, prefix, digits, suffix] = match;
  return { id, raw, prefix, value: Number(digits), minDigits: digits.length, suffix, label };
}

/** GET /api/home-stats/public  ->  { statusCode, data: [...] } */
export async function fetchHomeStats(signal?: AbortSignal): Promise<HomeStat[]> {
  const res = await fetch(`${API_BASE_URL}/api/home-stats/public`, {
    method: "GET",
    headers: { accept: "application/json" },
    cache: "no-store",
    signal,
  });

  if (!res.ok) throw new Error(`Home stats request failed (${res.status})`);

  const body = await res.json();
  const list: unknown = Array.isArray(body?.data) ? body.data : body?.data?.items;
  if (!Array.isArray(list)) return [];

  return (list as RawStat[])
    .filter((item) => item && typeof item === "object" && !item.deletedAt)
    .sort((a, b) => pickOrder(a) - pickOrder(b))
    .map((item, index) => {
      const raw = pickString(item, VALUE_KEYS);
      const label = pickString(item, LABEL_KEYS);
      const id = typeof item.id === "string" ? item.id : `stat-${index}`;
      return raw && label ? parseStat(id, raw, label) : null;
    })
    .filter((stat): stat is HomeStat => stat !== null);
}