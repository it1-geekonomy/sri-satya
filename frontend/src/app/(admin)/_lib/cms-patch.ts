import type { CmsFieldConfig, CmsModuleConfig } from "../_constants/cms-modules";
import type { CmsRecord } from "./cms-api";
import { formatDateInputValue } from "../_components/cms/CmsStatusBadge";
import {
  parseScopeItemsFromRecord,
  scopeRowsToPayload,
  type ScopeListRow,
} from "../_components/cms/CmsScopeItemsField";

const SKIP_EDIT_FIELDS = new Set(["resumeUrl"]);

function stableStringify(value: unknown): string {
  return JSON.stringify(value ?? null);
}

function normalizeText(value: unknown): string {
  if (value === undefined || value === null) return "";
  return String(value).trim();
}

function initialTextValue(field: CmsFieldConfig, record: CmsRecord): string {
  const existing = record[field.name];
  if (existing === undefined || existing === null) {
    return field.type === "sections" ? "[]" : (field.defaultValue ?? "");
  }
  if (field.type === "sections") {
    return Array.isArray(existing) ? JSON.stringify(existing) : "[]";
  }
  if (field.type === "date") return formatDateInputValue(existing);
  return String(existing);
}

function textChanged(
  field: CmsFieldConfig,
  nextRaw: string,
  record: CmsRecord,
): boolean {
  if (field.type === "password") return Boolean(nextRaw);
  const previousRaw = initialTextValue(field, record);
  if (field.type === "sections") {
    try {
      return (
        stableStringify(JSON.parse(nextRaw || "[]")) !==
        stableStringify(JSON.parse(previousRaw || "[]"))
      );
    } catch {
      return nextRaw !== previousRaw;
    }
  }
  if (field.type === "number") {
    return Number(nextRaw || 0) !== Number(previousRaw || 0);
  }
  return nextRaw.trim() !== previousRaw.trim();
}

export function pickChangedCmsFields(
  payload: Record<string, unknown>,
  record: CmsRecord,
  config: CmsModuleConfig,
  scopeLists: Record<string, ScopeListRow[]>,
): Record<string, unknown> {
  const changed: Record<string, unknown> = {};

  for (const field of config.fields) {
    if (SKIP_EDIT_FIELDS.has(field.name)) continue;

    if (field.type === "file") {
      if (payload[field.name] instanceof File) {
        changed[field.name] = payload[field.name];
      } else if (
        field.previewKey &&
        payload[field.previewKey] !== undefined &&
        normalizeText(payload[field.previewKey]) !==
          normalizeText(record[field.previewKey])
      ) {
        changed[field.previewKey] = payload[field.previewKey];
      }
      continue;
    }

    if (field.type === "multifile") {
      if (payload[field.name] === undefined) continue;
      const nextValue = payload[field.name];
      const previous = Array.isArray(record[field.previewKey ?? field.name])
        ? (record[field.previewKey ?? field.name] as unknown[])
        : [];
      const nextFiles = Array.isArray(nextValue)
        ? nextValue.filter((item): item is File => item instanceof File)
        : [];
      const nextUrls = Array.isArray(nextValue)
        ? nextValue.filter((item): item is string => typeof item === "string")
        : [];
      if (
        nextFiles.length > 0 ||
        stableStringify(nextUrls) !== stableStringify(previous)
      ) {
        changed[field.name] = nextValue;
      }
      continue;
    }

    if (field.type === "scopeList") {
      const nextItems = scopeRowsToPayload(scopeLists[field.name] ?? []);
      const previousItems = scopeRowsToPayload(
        parseScopeItemsFromRecord(record[field.name]),
      );
      if (stableStringify(nextItems) !== stableStringify(previousItems)) {
        changed[field.name] = nextItems;
      }
      continue;
    }

    if (field.type === "password") {
      if (typeof payload[field.name] === "string" && payload[field.name]) {
        changed[field.name] = payload[field.name];
      }
      continue;
    }

    const nextRaw =
      field.name in payload ? String(payload[field.name] ?? "") : "";
    if (textChanged(field, nextRaw, record)) {
      changed[field.name] =
        field.type === "number" ? Number(nextRaw) : nextRaw.trim();
    }
  }

  return changed;
}

export function cmsPatchToastMessage(
  config: CmsModuleConfig,
  updatedFields: string[],
  fallback: string,
): string {
  if (updatedFields.length === 0) return "No changes found.";
  if (updatedFields.length === 1) {
    const key = updatedFields[0];
    const field = config.fields.find(
      (item) => item.name === key || item.previewKey === key,
    );
    return `${field?.label ?? key} updated successfully.`;
  }
  return fallback;
}
