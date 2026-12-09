import type { CmsModuleConfig } from "../_constants/cms-modules";
import type { CmsRecord } from "./cms-api";

export type CmsBreadcrumbSegment = "list" | "create" | "detail" | "edit";

export type CmsBreadcrumbItem = {
  label: string;
  href?: string;
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isRecordIdSegment(segment: string): boolean {
  return UUID_RE.test(segment);
}

function normalizeBreadcrumbText(value: string): string {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

/** Avoid "Home Banners" → "Home Banner" style redundant crumbs. */
export function isRedundantModuleBreadcrumbLabel(
  label: string,
  config: CmsModuleConfig,
): boolean {
  const n = normalizeBreadcrumbText(label);
  const title = normalizeBreadcrumbText(config.title);
  const singular = normalizeBreadcrumbText(config.singularTitle);
  if (n === title || n === singular) return true;
  if (n === title.replace(/s$/i, "") || n === `${singular}s`) return true;
  return false;
}

function stringField(record: CmsRecord, key: string): string | undefined {
  const value = record[key];
  if (typeof value === "string" && value.trim()) return value.trim();
  return undefined;
}

function formatStatusLabel(record: CmsRecord): string | undefined {
  const status = stringField(record, "status");
  if (!status) return undefined;
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}

function formatPositionLabel(record: CmsRecord): string | undefined {
  const order = record.displayOrder;
  if (order === undefined || order === null || String(order).trim() === "") {
    return undefined;
  }
  return `Position ${order}`;
}

function joinLabelParts(...parts: Array<string | undefined>): string | undefined {
  const cleaned = parts.filter((p): p is string => Boolean(p?.trim()));
  return cleaned.length > 0 ? cleaned.join(" — ") : undefined;
}

function shortRecordRef(recordId: string): string {
  return recordId.replace(/-/g, "").slice(0, 8).toUpperCase();
}

/** Module-aware, human-readable label for detail / edit breadcrumbs. */
export function buildRecordBreadcrumbLabel(
  config: CmsModuleConfig,
  record: CmsRecord,
): string | undefined {
  switch (config.key) {
    case "home-banners":
      return joinLabelParts(formatStatusLabel(record), formatPositionLabel(record));

    case "home-stats": {
      const label = stringField(record, "label");
      const value = stringField(record, "statValue");
      if (label && value) return `${label} · ${value}`;
      return label ?? value ?? formatPositionLabel(record);
    }

    case "certifications": {
      const order = record.displayOrder;
      const slot =
        order !== undefined && order !== null && String(order).trim() !== ""
          ? `Certificate #${order}`
          : undefined;
      return joinLabelParts(slot, formatStatusLabel(record));
    }

    case "teams": {
      const name = stringField(record, "fullName");
      const role = stringField(record, "designation");
      if (name && role) return `${name} · ${role}`;
      return name ?? role ?? formatPositionLabel(record);
    }

    case "projects": {
      const title = stringField(record, "title");
      const client = stringField(record, "clientName");
      if (title && client) return `${title} · ${client}`;
      return title ?? client;
    }

    case "blogs": {
      const title = stringField(record, "title");
      const category = stringField(record, "category");
      if (title && category) return `${title} · ${category}`;
      return title ?? category;
    }

    case "services": {
      const serviceName = stringField(record, "serviceName");
      const title = stringField(record, "title");
      if (serviceName && title) return `${serviceName} · ${title}`;
      return serviceName ?? title;
    }

    case "legal-documents": {
      const title = stringField(record, "title");
      const type = stringField(record, "type");
      if (title) return title;
      if (type) {
        const readable = type.replace(/_/g, " ");
        return readable.charAt(0).toUpperCase() + readable.slice(1).toLowerCase();
      }
      return undefined;
    }

    case "leads-contact": {
      const name = stringField(record, "fullName");
      const subject = stringField(record, "subject");
      const email = stringField(record, "email");
      if (name && subject) return `${name} · ${subject}`;
      return name ?? subject ?? email;
    }

    case "clients":
      return stringField(record, "name");

    case "users": {
      const name = stringField(record, "fullName");
      const email = stringField(record, "email");
      return name ?? email;
    }

    default:
      break;
  }

  for (const key of [
    "title",
    "name",
    "fullName",
    "label",
    "statValue",
    "slug",
    "email",
    "subject",
    "type",
  ]) {
    const value = stringField(record, key);
    if (value) return value;
  }

  return formatPositionLabel(record);
}

export function resolveRecordBreadcrumbLabel(
  config: CmsModuleConfig,
  options?: {
    recordLabel?: string;
    record?: CmsRecord;
    recordId?: string;
  },
): string {
  const built =
    options?.record !== undefined
      ? buildRecordBreadcrumbLabel(config, options.record)
      : undefined;

  const candidates = [options?.recordLabel?.trim(), built].filter(
    Boolean,
  ) as string[];

  for (const candidate of candidates) {
    if (!isRedundantModuleBreadcrumbLabel(candidate, config)) {
      return candidate;
    }
  }

  if (options?.recordId && isRecordIdSegment(options.recordId)) {
    return `${config.singularTitle} · ${shortRecordRef(options.recordId)}`;
  }

  return `${config.singularTitle} record`;
}

export function getCmsBreadcrumbs(
  config: CmsModuleConfig,
  segment: CmsBreadcrumbSegment,
  recordId?: string,
  _recordLabel?: string,
  _record?: CmsRecord,
): CmsBreadcrumbItem[] {
  const moduleHref = config.basePath;
  const crumbs: CmsBreadcrumbItem[] = [
    { label: "Dashboard", href: "/admin" },
    {
      label: config.title,
      href: segment === "list" ? undefined : moduleHref,
    },
  ];

  if (segment === "create") {
    crumbs.push({ label: "Create" });
    return crumbs;
  }

  if (!recordId || !isRecordIdSegment(recordId)) {
    return crumbs;
  }

  const detailHref = `${moduleHref}/${recordId}`;

  if (segment === "detail") {
    crumbs.push({ label: "View" });
    return crumbs;
  }

  if (segment === "edit") {
    crumbs.push({ label: "View", href: detailHref });
    crumbs.push({ label: "Edit" });
    return crumbs;
  }

  return crumbs;
}

export function getDashboardBreadcrumbs(): CmsBreadcrumbItem[] {
  return [{ label: "Dashboard" }];
}