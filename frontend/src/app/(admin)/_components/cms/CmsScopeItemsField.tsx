"use client";

import { cn } from "@/lib/cn";

export type ScopeListRow = {
  title: string;
  description: string;
};

export function emptyScopeRow(): ScopeListRow {
  return { title: "", description: "" };
}

export function parseScopeItemsFromRecord(raw: unknown): ScopeListRow[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return [emptyScopeRow()];
  }
  const rows = raw
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const record = item as Record<string, unknown>;
      return {
        title: typeof record.title === "string" ? record.title : "",
        description: typeof record.description === "string" ? record.description : "",
      };
    })
    .filter((row): row is ScopeListRow => row !== null);
  return rows.length > 0 ? rows : [emptyScopeRow()];
}

/** Backend expects `{ title, description }[]` with both fields non-empty per item. */
export function scopeRowsToPayload(rows: ScopeListRow[]): ScopeListRow[] {
  return rows
    .map((row) => ({
      title: row.title.trim(),
      description: row.description.trim(),
    }))
    .filter((row) => row.title || row.description);
}

export function validateScopeRows(rows: ScopeListRow[], label: string): string | null {
  const payload = scopeRowsToPayload(rows);
  for (const row of payload) {
    if (!row.title || !row.description) {
      return `Each ${label.toLowerCase()} entry needs both a title and a description. Remove empty rows or fill in both fields.`;
    }
  }
  return null;
}

type CmsScopeItemsFieldProps = {
  id: string;
  label: string;
  helperText?: string;
  errorMsg?: string;
  disabled?: boolean;
  rows: ScopeListRow[];
  onChange: (rows: ScopeListRow[]) => void;
};

export function CmsScopeItemsField({
  id,
  label,
  helperText,
  errorMsg,
  disabled,
  rows,
  onChange,
}: CmsScopeItemsFieldProps) {
  const updateRow = (index: number, patch: Partial<ScopeListRow>) => {
    onChange(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  };

  const removeRow = (index: number) => {
    if (rows.length <= 1) {
      onChange([emptyScopeRow()]);
      return;
    }
    onChange(rows.filter((_, i) => i !== index));
  };

  return (
    <fieldset className="space-y-4">
      <legend className="font-55-roman text-sm text-[#202020]">{label}</legend>
      {helperText ? (
        <p className="font-45-light text-xs text-[#626260]">{helperText}</p>
      ) : null}

      <ul className="space-y-4">
        {rows.map((row, index) => (
          <li
            key={`${id}-row-${index}`}
            className="space-y-3 border border-[#e5e5e2] bg-[#fafaf9] p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-55-roman text-xs tracking-[0.06em] text-[#626260] uppercase">
                Item {index + 1}
              </p>
              <button
                type="button"
                disabled={disabled}
                onClick={() => removeRow(index)}
                className="cursor-pointer font-55-roman text-[11px] tracking-[0.05em] text-[#6b1720] uppercase hover:underline disabled:opacity-50"
              >
                Remove
              </button>
            </div>

            <div>
              <label
                htmlFor={`${id}-${index}-title`}
                className="block font-55-roman text-xs text-[#202020]"
              >
                Title
              </label>
              <input
                id={`${id}-${index}-title`}
                type="text"
                disabled={disabled}
                placeholder="e.g. Factory and industrial buildings"
                value={row.title}
                onChange={(e) => updateRow(index, { title: e.target.value })}
                className={cn(
                  "mt-1.5 w-full border border-[#d6d6d2] bg-white px-3 py-2.5 font-45-light text-sm text-[#202020] placeholder:text-[#8e8e8e] focus:border-[#202020] focus:outline-none",
                  errorMsg && "border-[#6b1720]",
                )}
              />
            </div>

            <div>
              <label
                htmlFor={`${id}-${index}-description`}
                className="block font-55-roman text-xs text-[#202020]"
              >
                Description
              </label>
              <textarea
                id={`${id}-${index}-description`}
                rows={3}
                disabled={disabled}
                placeholder="Short description for this scope point..."
                value={row.description}
                onChange={(e) => updateRow(index, { description: e.target.value })}
                className={cn(
                  "mt-1.5 w-full border border-[#d6d6d2] bg-white px-3 py-2.5 font-45-light text-sm text-[#202020] placeholder:text-[#8e8e8e] focus:border-[#202020] focus:outline-none",
                  errorMsg && "border-[#6b1720]",
                )}
              />
            </div>
          </li>
        ))}
      </ul>

      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange([...rows, emptyScopeRow()])}
        className="inline-flex h-9 cursor-pointer items-center justify-center border border-[#d6d6d2] px-4 font-55-roman text-[11px] tracking-[0.05em] text-[#202020] uppercase transition-colors hover:border-[#202020] disabled:opacity-50"
      >
        + Add scope item
      </button>

      {errorMsg ? (
        <p className="font-45-light text-xs text-[#6b1720]" role="alert">
          {errorMsg}
        </p>
      ) : null}
    </fieldset>
  );
}