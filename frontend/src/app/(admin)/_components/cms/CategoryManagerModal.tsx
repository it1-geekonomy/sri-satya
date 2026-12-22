"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Typography } from "@/lib/Typography";
import { getStoredToken } from "../../_lib/auth";
import {
  cmsCreate,
  cmsDelete,
  cmsList,
  cmsUpdate,
} from "../../_lib/cms-api";

type CategoryRow = {
  id: string;
  name: string;
};

type CategoryManagerModalProps = {
  open: boolean;
  title: string;
  endpoint: string;
  onClose: () => void;
};

export function CategoryManagerModal({
  open,
  title,
  endpoint,
  onClose,
}: CategoryManagerModalProps) {
  const [items, setItems] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCategories = useCallback(async () => {
    const token = getStoredToken();
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await cmsList(endpoint, token, { limit: 100 });
      setItems(
        res.items
          .map((item) => ({
            id: item.id,
            name: typeof item.name === "string" ? item.name : "",
          }))
          .filter((item) => item.name),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    if (!open) return;
    const token = getStoredToken();
    if (!token) return;

    let cancelled = false;
    void cmsList(endpoint, token, { limit: 100 })
      .then((res) => {
        if (cancelled) return;
        setItems(
          res.items
            .map((item) => ({
              id: item.id,
              name: typeof item.name === "string" ? item.name : "",
            }))
            .filter((item) => item.name),
        );
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load categories.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, endpoint]);

  if (!open) return null;

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const token = getStoredToken();
    if (!token) return;

    setBusy(true);
    setError(null);
    try {
      await cmsCreate(endpoint, { name: trimmed }, token, false);
      setNewName("");
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create category.");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEdit = async (id: string) => {
    const trimmed = editingName.trim();
    if (!trimmed) return;
    const token = getStoredToken();
    if (!token) return;

    setBusy(true);
    setError(null);
    try {
      const current = items.find((row) => row.id === id);
      if (current && current.name.trim() === trimmed) {
        setError("No changes found.");
        return;
      }
      const updated = await cmsUpdate(endpoint, id, { name: trimmed }, token, false);
      if (updated.noChanges) {
        setError("No changes found.");
        return;
      }
      setEditingId(null);
      setEditingName("");
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update category.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    const token = getStoredToken();
    if (!token) return;

    setBusy(true);
    setError(null);
    try {
      await cmsDelete(endpoint, id, token);
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete category.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-lg border border-[#e5e5e2] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#e5e5e2] px-6 py-4">
          <Typography variant="heading-5" as="h2" className="font-55-roman! text-[#202020]">
            {title}
          </Typography>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-pointer px-2 py-1 font-55-roman text-sm text-[#626260] hover:text-[#202020]"
          >
            ✕
          </button>
        </div>

        <div className="space-y-5 p-6">
          <form onSubmit={handleAdd} className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="New category name..."
              disabled={busy}
              className="h-10 flex-1 border border-[#d6d6d2] bg-white px-3 font-45-light text-sm text-[#202020] placeholder:text-[#8e8e8e] focus:border-[#202020] focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !newName.trim()}
              className="inline-flex h-10 cursor-pointer items-center bg-[#6b1720] px-4 font-55-roman text-xs tracking-[0.06em] text-white uppercase transition-colors hover:bg-[#531118] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Add
            </button>
          </form>

          {error && (
            <p className="border-l-2 border-[#6b1720] bg-[#fef8f5] px-3 py-2 font-45-light text-xs text-[#6b1720]">
              {error}
            </p>
          )}

          <div className="max-h-72 overflow-y-auto border border-[#e5e5e2]">
            {loading ? (
              <p className="p-4 text-center font-45-light text-sm text-[#626260]">
                Loading categories...
              </p>
            ) : items.length === 0 ? (
              <p className="p-4 text-center font-45-light text-sm text-[#626260]">
                No categories yet. Add one above.
              </p>
            ) : (
              <ul className="divide-y divide-[#e5e5e2]">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-4 py-2.5"
                  >
                    {editingId === item.id ? (
                      <div className="flex flex-1 items-center gap-2">
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          disabled={busy}
                          className="h-8 flex-1 border border-[#d6d6d2] px-2 font-45-light text-sm text-[#202020] focus:border-[#202020] focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={busy || !editingName.trim()}
                          onClick={() => void handleSaveEdit(item.id)}
                          className="cursor-pointer bg-[#202020] px-2.5 py-1 font-55-roman text-[11px] text-white uppercase"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setEditingId(null);
                            setEditingName("");
                          }}
                          className="cursor-pointer border border-[#d6d6d2] px-2.5 py-1 font-55-roman text-[11px] text-[#202020] uppercase"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="font-45-light text-sm text-[#202020]">
                          {item.name}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              setEditingId(item.id);
                              setEditingName(item.name);
                            }}
                            title="Rename"
                            className="cursor-pointer border border-[#d6d6d2] px-2 py-1 font-55-roman text-[11px] text-[#202020] hover:border-[#202020]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleDelete(item.id)}
                            title="Delete"
                            className="cursor-pointer border border-[#d6d6d2] px-2 py-1 font-55-roman text-[11px] text-[#6b1720] hover:border-[#6b1720]"
                          >
                            Delete
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
