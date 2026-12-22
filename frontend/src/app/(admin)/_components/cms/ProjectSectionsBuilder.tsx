"use client";

export type ProjectSection =
  | { type: "text"; title: string; content: string }
  | { type: "table"; title: string; rows: { label: string; value: string }[] }
  | { type: "highlights"; title: string; items: { value: string; label: string }[] };

export function parseSectionsValue(raw: string): ProjectSection[] {
  if (!raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ProjectSection[]) : [];
  } catch {
    return [];
  }
}

type ProjectSectionsBuilderProps = {
  value: string;
  disabled?: boolean;
  onChange: (nextJson: string) => void;
};

export function ProjectSectionsBuilder({
  value,
  disabled,
  onChange,
}: ProjectSectionsBuilderProps) {
  const sections = parseSectionsValue(value);

  const commit = (next: ProjectSection[]) => {
    onChange(JSON.stringify(next));
  };

  const addSection = (type: ProjectSection["type"]) => {
    if (type === "text") {
      commit([...sections, { type: "text", title: "", content: "" }]);
    } else if (type === "table") {
      commit([
        ...sections,
        { type: "table", title: "Project Details", rows: [{ label: "", value: "" }] },
      ]);
    } else {
      commit([
        ...sections,
        { type: "highlights", title: "Key Highlights", items: [{ value: "", label: "" }] },
      ]);
    }
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    commit(copy);
  };

  const removeSection = (idx: number) => {
    commit(sections.filter((_, i) => i !== idx));
  };

  const updateSection = (idx: number, updated: ProjectSection) => {
    commit(sections.map((sec, i) => (i === idx ? updated : sec)));
  };

  return (
    <div className="mt-2 min-w-0 space-y-4">
      {sections.map((sec, idx) => (
        <div
          key={idx}
          className="min-w-0 space-y-3 overflow-hidden border border-[#e5e5e2] bg-[#fafaf9] p-3 sm:p-4"
        >
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-[#e5e5e2] pb-2.5">
            <span className="min-w-0 font-55-roman text-sm tracking-[0.06em] text-[#6b1720] uppercase">
              {sec.type === "text"
                ? "Text Section"
                : sec.type === "table"
                  ? "Details / Scope Table"
                  : "Key Highlights"}
            </span>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                disabled={disabled || idx === 0}
                onClick={() => moveSection(idx, -1)}
                className="cursor-pointer border border-[#d6d6d2] bg-white px-2 py-0.5 font-55-roman text-sm text-[#202020] disabled:opacity-40"
              >
                ↑
              </button>
              <button
                type="button"
                disabled={disabled || idx === sections.length - 1}
                onClick={() => moveSection(idx, 1)}
                className="cursor-pointer border border-[#d6d6d2] bg-white px-2 py-0.5 font-55-roman text-sm text-[#202020] disabled:opacity-40"
              >
                ↓
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => removeSection(idx)}
                className="cursor-pointer border border-[#d6d6d2] bg-white px-2 py-0.5 font-55-roman text-sm text-[#6b1720]"
              >
                Remove
              </button>
            </div>
          </div>

          <input
            type="text"
            disabled={disabled}
            value={sec.title}
            onChange={(e) => updateSection(idx, { ...sec, title: e.target.value })}
            placeholder={
              sec.type === "text"
                ? "Section Title (e.g. Architectural Design)"
                : sec.type === "table"
                  ? "Table Title (e.g. Project Details or Scope of Work)"
                  : "Highlights Title (e.g. Key Highlights)"
            }
            className="h-10 w-full min-w-0 border border-[#d6d6d2] bg-white px-3 font-55-roman text-base text-[#202020] focus:border-[#202020] focus:outline-none"
          />

          {sec.type === "text" && (
            <textarea
              rows={4}
              disabled={disabled}
              value={sec.content}
              onChange={(e) => updateSection(idx, { ...sec, content: e.target.value })}
              placeholder="Write section paragraphs..."
              className="w-full min-w-0 border border-[#d6d6d2] bg-white p-3 font-45-light text-base text-[#202020] focus:border-[#202020] focus:outline-none"
            />
          )}

          {sec.type === "table" && (
            <div className="min-w-0 space-y-2">
              {sec.rows.map((row, rIdx) => (
                <div
                  key={rIdx}
                  className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
                >
                  <input
                    type="text"
                    disabled={disabled}
                    value={row.label}
                    onChange={(e) => {
                      const rows = sec.rows.map((r, i) =>
                        i === rIdx ? { ...r, label: e.target.value } : r,
                      );
                      updateSection(idx, { ...sec, rows });
                    }}
                    placeholder="Label (e.g. Hospital Capacity)"
                    className="col-span-2 h-9 w-full min-w-0 border border-[#d6d6d2] bg-white px-2.5 font-45-light text-base text-[#202020] focus:border-[#202020] focus:outline-none sm:col-span-1"
                  />
                  <input
                    type="text"
                    disabled={disabled}
                    value={row.value}
                    onChange={(e) => {
                      const rows = sec.rows.map((r, i) =>
                        i === rIdx ? { ...r, value: e.target.value } : r,
                      );
                      updateSection(idx, { ...sec, rows });
                    }}
                    placeholder="Value (e.g. 250 Beds)"
                    className="h-9 w-full min-w-0 border border-[#d6d6d2] bg-white px-2.5 font-45-light text-base text-[#202020] focus:border-[#202020] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      const rows = sec.rows.filter((_, i) => i !== rIdx);
                      updateSection(idx, { ...sec, rows });
                    }}
                    className="h-9 w-9 shrink-0 cursor-pointer border border-[#d6d6d2] bg-white px-2.5 font-55-roman text-sm text-[#6b1720] sm:w-auto"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                type="button"
                disabled={disabled}
                onClick={() =>
                  updateSection(idx, {
                    ...sec,
                    rows: [...sec.rows, { label: "", value: "" }],
                  })
                }
                className="cursor-pointer border border-[#d6d6d2] bg-white px-3 py-1.5 font-55-roman text-sm text-[#202020] uppercase hover:border-[#202020]"
              >
                + Add Row
              </button>
            </div>
          )}

          {sec.type === "highlights" && (
            <div className="min-w-0 space-y-2">
              {sec.items.map((item, iIdx) => (
                <div
                  key={iIdx}
                  className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
                >
                  <input
                    type="text"
                    disabled={disabled}
                    value={item.value}
                    onChange={(e) => {
                      const items = sec.items.map((it, i) =>
                        i === iIdx ? { ...it, value: e.target.value } : it,
                      );
                      updateSection(idx, { ...sec, items });
                    }}
                    placeholder="Value (e.g. ₹110.25 Cr)"
                    className="col-span-2 h-9 w-full min-w-0 border border-[#d6d6d2] bg-white px-2.5 font-45-light text-base text-[#202020] focus:border-[#202020] focus:outline-none sm:col-span-1"
                  />
                  <input
                    type="text"
                    disabled={disabled}
                    value={item.label}
                    onChange={(e) => {
                      const items = sec.items.map((it, i) =>
                        i === iIdx ? { ...it, label: e.target.value } : it,
                      );
                      updateSection(idx, { ...sec, items });
                    }}
                    placeholder="Label (e.g. Project value)"
                    className="h-9 w-full min-w-0 border border-[#d6d6d2] bg-white px-2.5 font-45-light text-base text-[#202020] focus:border-[#202020] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      const items = sec.items.filter((_, i) => i !== iIdx);
                      updateSection(idx, { ...sec, items });
                    }}
                    className="h-9 w-9 shrink-0 cursor-pointer border border-[#d6d6d2] bg-white px-2.5 font-55-roman text-sm text-[#6b1720] sm:w-auto"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                type="button"
                disabled={disabled}
                onClick={() =>
                  updateSection(idx, {
                    ...sec,
                    items: [...sec.items, { value: "", label: "" }],
                  })
                }
                className="cursor-pointer border border-[#d6d6d2] bg-white px-3 py-1.5 font-55-roman text-sm text-[#202020] uppercase hover:border-[#202020]"
              >
                + Add Highlight
              </button>
            </div>
          )}
        </div>
      ))}

      <div className="flex min-w-0 flex-wrap gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => addSection("table")}
          className="max-w-full cursor-pointer border border-[#d6d6d2] bg-white px-3 py-2 font-55-roman text-sm text-[#202020] uppercase transition-colors hover:border-[#202020]"
        >
          + Add Details / Scope Table
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => addSection("highlights")}
          className="max-w-full cursor-pointer border border-[#d6d6d2] bg-white px-3 py-2 font-55-roman text-sm text-[#202020] uppercase transition-colors hover:border-[#202020]"
        >
          + Add Key Highlights
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => addSection("text")}
          className="max-w-full cursor-pointer border border-[#d6d6d2] bg-white px-3 py-2 font-55-roman text-sm text-[#202020] uppercase transition-colors hover:border-[#202020]"
        >
          + Add Text Section
        </button>
      </div>
    </div>
  );
}
