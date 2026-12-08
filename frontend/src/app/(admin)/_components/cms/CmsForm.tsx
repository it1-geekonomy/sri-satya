"use client";

import { useEffect, useMemo, useRef, useState, type DragEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Typography } from "@/lib/Typography";
import { cn } from "@/lib/cn";
import { getStoredToken } from "../../_lib/auth";
import { cmsCreate, cmsList, cmsUpdate, type CmsRecord } from "../../_lib/cms-api";
import type { CmsFieldConfig, CmsFieldOption, CmsModuleConfig } from "../../_constants/cms-modules";
import { RichTextEditor } from "./RichTextEditor";
import { formatDateInputValue } from "./CmsStatusBadge";

type CmsFormProps = {
  config: CmsModuleConfig;
  mode: "create" | "edit";
  initialRecord?: CmsRecord;
};

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildInitialTextValues(
  fields: readonly CmsFieldConfig[],
  initialRecord?: CmsRecord,
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const field of fields) {
    if (field.type === "file" || field.type === "multifile") continue;
    if (field.type === "password") {
      result[field.name] = "";
      continue;
    }
    const existing = initialRecord?.[field.name];
    if (existing !== undefined && existing !== null) {
      result[field.name] =
        field.type === "date" ? formatDateInputValue(existing) : String(existing);
    } else {
      result[field.name] = field.defaultValue ?? "";
    }
  }
  return result;
}

function UploadCloudIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-8 text-[#6b1720]"
    >
      <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
      <path d="M12 12v9" />
      <path d="m16 16-4-4-4 4" />
    </svg>
  );
}

type SingleFileDropzoneProps = {
  id: string;
  label: string;
  required?: boolean;
  helperText?: string;
  errorMsg?: string;
  disabled: boolean;
  file: File | null | undefined;
  existingUrl?: string;
  removedExisting?: boolean;
  onChange: (file: File | null) => void;
  onRemoveExisting?: () => void;
};

function SingleFileDropzone({
  id,
  label,
  required,
  helperText,
  errorMsg,
  disabled,
  file,
  existingUrl,
  removedExisting,
  onChange,
  onRemoveExisting,
}: SingleFileDropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const localPreviewUrl = useMemo(() => {
    if (!file) return null;
    return URL.createObjectURL(file);
  }, [file]);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  const effectiveExistingUrl = removedExisting ? undefined : existingUrl;
  const previewUrl = localPreviewUrl ?? effectiveExistingUrl ?? null;

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    const dropped = event.dataTransfer.files?.[0];
    if (dropped && dropped.type.startsWith("image/")) {
      onChange(dropped);
    }
  };

  const canRemove = Boolean(file || (effectiveExistingUrl && !required));

  return (
    <div>
      <span className="block font-55-roman text-sm text-[#202020]">
        {label}
        {required && " *"}
      </span>

      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "mt-2 flex cursor-pointer flex-col items-center justify-center border border-dashed bg-[#fafaf9] p-6 text-center transition-colors",
          dragging
            ? "border-[#6b1720] bg-[#fef8f5]"
            : errorMsg
              ? "border-[#6b1720]"
              : "border-[#c9c9c5] hover:border-[#202020]",
          disabled && "cursor-not-allowed opacity-60",
        )}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="image/*"
          disabled={disabled}
          onChange={(e) => onChange(e.target.files?.[0] ?? null)}
          className="sr-only"
        />

        {previewUrl ? (
          <div className="flex w-full flex-col items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt={label}
              className="max-h-48 w-auto border border-[#e5e5e2] bg-white object-contain"
            />
            <div className="flex flex-wrap items-center justify-center gap-3">
              <span className="font-45-light text-xs text-[#4a4a48]">
                {file ? file.name : "Current image"}
              </span>
              <span className="border border-[#202020] bg-white px-3 py-1 font-55-roman text-[11px] tracking-[0.06em] text-[#202020] uppercase">
                Change image
              </span>
              {canRemove && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    if (inputRef.current) inputRef.current.value = "";
                    if (file) {
                      onChange(null);
                    } else if (effectiveExistingUrl && onRemoveExisting) {
                      onRemoveExisting();
                    }
                  }}
                  className="cursor-pointer border border-[#d6d6d2] bg-white px-3 py-1 font-55-roman text-[11px] tracking-[0.06em] text-[#6b1720] uppercase hover:border-[#6b1720]"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 py-3">
            <UploadCloudIcon />
            <p className="font-55-roman text-sm text-[#202020]">
              Click to upload <span className="font-45-light text-[#626260]">or drag and drop</span>
            </p>
            <p className="font-45-light text-xs text-[#626260]">
              {helperText ?? "WebP, AVIF, JPEG, or PNG (max 5MB)"}
            </p>
          </div>
        )}
      </label>

      {errorMsg && (
        <p className="mt-1.5 font-45-light text-xs text-[#6b1720]">{errorMsg}</p>
      )}
    </div>
  );
}

type MultiFileDropzoneProps = {
  id: string;
  label: string;
  helperText?: string;
  disabled: boolean;
  files: File[];
  existingUrls: string[];
  onChange: (files: File[]) => void;
  onRemoveFile: (index: number) => void;
  onRemoveExistingUrl: (url: string) => void;
};

function MultiFileDropzone({
  id,
  label,
  helperText,
  disabled,
  files,
  existingUrls,
  onChange,
  onRemoveFile,
  onRemoveExistingUrl,
}: MultiFileDropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const localUrls = useMemo(
    () => files.map((file) => URL.createObjectURL(file)),
    [files],
  );

  useEffect(() => {
    return () => {
      for (const url of localUrls) URL.revokeObjectURL(url);
    };
  }, [localUrls]);

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    const dropped = Array.from(event.dataTransfer.files ?? []).filter((f) =>
      f.type.startsWith("image/"),
    );
    if (dropped.length > 0) onChange([...files, ...dropped]);
  };

  return (
    <div>
      <span className="block font-55-roman text-sm text-[#202020]">{label}</span>

      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "mt-2 flex cursor-pointer flex-col items-center justify-center border border-dashed bg-[#fafaf9] p-6 text-center transition-colors",
          dragging
            ? "border-[#6b1720] bg-[#fef8f5]"
            : "border-[#c9c9c5] hover:border-[#202020]",
          disabled && "cursor-not-allowed opacity-60",
        )}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="image/*"
          multiple
          disabled={disabled}
          onChange={(e) => {
            const picked = e.target.files ? Array.from(e.target.files) : [];
            if (picked.length > 0) {
              onChange([...files, ...picked]);
            }
            if (inputRef.current) inputRef.current.value = "";
          }}
          className="sr-only"
        />

        <UploadCloudIcon />
        <p className="mt-2 font-55-roman text-sm text-[#202020]">
          Click to upload images{" "}
          <span className="font-45-light text-[#626260]">or drag and drop</span>
        </p>
        <p className="mt-1 font-45-light text-xs text-[#626260]">
          {helperText ?? "Select one or more image files."}
        </p>
      </label>

      {(existingUrls.length > 0 || localUrls.length > 0) && (
        <div className="mt-3 flex flex-wrap gap-3">
          {existingUrls.map((url, idx) => (
            <div key={`existing-${url}-${idx}`} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`${label} ${idx + 1}`}
                className="h-20 w-28 border border-[#e5e5e2] bg-white object-cover"
              />
              <button
                type="button"
                disabled={disabled}
                onClick={() => onRemoveExistingUrl(url)}
                aria-label={`Remove ${label} ${idx + 1}`}
                title="Remove image"
                className="absolute -top-2 -right-2 flex size-5 cursor-pointer items-center justify-center rounded-full bg-[#6b1720] font-55-roman text-[11px] text-white shadow hover:bg-[#531118]"
              >
                ×
              </button>
            </div>
          ))}
          {localUrls.map((url, idx) => (
            <div key={`local-${url}-${idx}`} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`New ${label} ${idx + 1}`}
                className="h-20 w-28 border border-[#e5e5e2] bg-white object-cover"
              />
              <button
                type="button"
                disabled={disabled}
                onClick={() => {
                  if (inputRef.current) inputRef.current.value = "";
                  onRemoveFile(idx);
                }}
                aria-label={`Remove new ${label} ${idx + 1}`}
                title="Remove image"
                className="absolute -top-2 -right-2 flex size-5 cursor-pointer items-center justify-center rounded-full bg-[#6b1720] font-55-roman text-[11px] text-white shadow hover:bg-[#531118]"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CmsForm({ config, mode, initialRecord }: CmsFormProps) {
  const router = useRouter();
  const hasSlugField = config.fields.some((f) => f.name === "slug");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(
    () => mode === "edit" && Boolean(initialRecord?.slug),
  );
  const [textValues, setTextValues] = useState<Record<string, string>>(() =>
    buildInitialTextValues(config.fields, initialRecord),
  );
  const [singleFiles, setSingleFiles] = useState<Record<string, File | null>>({});
  const [removedExisting, setRemovedExisting] = useState<Record<string, boolean>>({});
  const [multiFiles, setMultiFiles] = useState<Record<string, File[]>>({});
  const [removedGalleryUrls, setRemovedGalleryUrls] = useState<Record<string, string[]>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [dynamicOptions, setDynamicOptions] = useState<Record<string, CmsFieldOption[]>>({});
  const [quickAddField, setQuickAddField] = useState<string | null>(null);
  const [quickAddName, setQuickAddName] = useState("");
  const [quickAddBusy, setQuickAddBusy] = useState(false);
  const [quickAddError, setQuickAddError] = useState<string | null>(null);

  useEffect(() => {
    const endpointFields = config.fields.filter((f) => Boolean(f.optionsEndpoint));
    if (endpointFields.length === 0) return;

    const token = getStoredToken();
    if (!token) return;

    let cancelled = false;
    void Promise.all(
      endpointFields.map(async (field) => {
        try {
          const result = await cmsList(field.optionsEndpoint!, token, {
            limit: 100,
          });
          const options = result.items
            .map((item) => {
              const name = typeof item.name === "string" ? item.name.trim() : "";
              return name ? { label: name, value: name } : null;
            })
            .filter((opt): opt is CmsFieldOption => opt !== null);
          return [field.name, options] as const;
        } catch {
          return [field.name, [] as CmsFieldOption[]] as const;
        }
      }),
    ).then((entries) => {
      if (cancelled) return;
      setDynamicOptions(Object.fromEntries(entries));
    });

    return () => {
      cancelled = true;
    };
  }, [config.fields]);

  const handleQuickAddCategory = async (field: CmsFieldConfig) => {
    const trimmed = quickAddName.trim();
    if (!trimmed || !field.optionsEndpoint) return;
    const token = getStoredToken();
    if (!token) return;

    setQuickAddBusy(true);
    setQuickAddError(null);
    try {
      const created = await cmsCreate(field.optionsEndpoint, { name: trimmed }, token, false);
      const createdName = typeof created.name === "string" ? created.name.trim() : trimmed;
      setDynamicOptions((prev) => {
        const existing = prev[field.name] ?? [];
        if (existing.some((opt) => opt.value.toLowerCase() === createdName.toLowerCase())) {
          return prev;
        }
        return {
          ...prev,
          [field.name]: [...existing, { label: createdName, value: createdName }].sort((a, b) =>
            a.label.localeCompare(b.label),
          ),
        };
      });
      setTextValues((prev) => ({ ...prev, [field.name]: createdName }));
      setFieldErrors((prev) => ({ ...prev, [field.name]: "" }));
      setQuickAddName("");
      setQuickAddField(null);
    } catch (err) {
      setQuickAddError(err instanceof Error ? err.message : "Failed to add category.");
    } finally {
      setQuickAddBusy(false);
    }
  };

  const validate = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    for (const field of config.fields) {
      const isRequired =
        mode === "create" ? field.requiredOnCreate : field.requiredOnEdit;

      if (field.type === "file") {
        if (isRequired && !singleFiles[field.name]) {
          errors[field.name] = `${field.label} is required.`;
        }
        continue;
      }

      if (field.type === "multifile") continue;

      const value = textValues[field.name] ?? "";
      const effectiveText =
        field.type === "richtext"
          ? value.replace(/<[^>]*>/g, "").trim()
          : value.trim();
      if (isRequired && !effectiveText) {
        errors[field.name] = `${field.label} is required.`;
        continue;
      }

      if (value && field.minLength && value.length < field.minLength) {
        errors[field.name] = `${field.label} must be at least ${field.minLength} characters.`;
      }
    }
    return errors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const token = getStoredToken();
    if (!token) {
      router.replace("/admin/login");
      return;
    }

    setFieldErrors({});
    setSubmitError(null);
    setSubmitting(true);

    try {
      const payload: Record<string, unknown> = {};

      for (const field of config.fields) {
        if (field.type === "file") {
          const file = singleFiles[field.name];
          if (file) {
            payload[field.name] = file;
          } else if (mode === "edit" && removedExisting[field.name] && field.previewKey) {
            payload[field.previewKey] = "";
          }
          continue;
        }
        if (field.type === "multifile") {
          const files = multiFiles[field.name] ?? [];
          const removedSet = new Set(removedGalleryUrls[field.name] ?? []);
          if (mode === "edit" && removedSet.size > 0 && field.previewKey) {
            const rawExisting = initialRecord?.[field.previewKey];
            const existingList = Array.isArray(rawExisting)
              ? rawExisting.filter((u): u is string => typeof u === "string")
              : [];
            const keptList = existingList.filter((u) => !removedSet.has(u));
            payload[field.name] = [...keptList, ...files];
          } else if (files.length > 0) {
            payload[field.name] = files;
          }
          continue;
        }

        const raw = textValues[field.name] ?? "";
        if (field.type === "password" && !raw) continue;
        if (!raw.trim()) continue;

        payload[field.name] =
          field.type === "number" ? Number(raw) : raw.trim();
      }

      if (mode === "create") {
        const created = await cmsCreate(
          config.endpoint,
          payload,
          token,
          config.isMultipart,
        );
        router.replace(`${config.basePath}/${created.id}`);
      } else if (initialRecord) {
        await cmsUpdate(
          config.endpoint,
          initialRecord.id,
          payload,
          token,
          config.isMultipart,
        );
        router.replace(`${config.basePath}/${initialRecord.id}`);
      }
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to save record.",
      );
      setSubmitting(false);
    }
  };

  const cancelHref =
    mode === "edit" && initialRecord
      ? `${config.basePath}/${initialRecord.id}`
      : config.basePath;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#e5e5e2] pb-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 bg-[#6b1720]" />
            <span className="font-55-roman text-xs tracking-[0.18em] text-[#626260] uppercase">
              {config.title}
            </span>
          </div>
          <Typography variant="heading-4" as="h1" className="mt-1 font-55-roman! text-[#202020]">
            {mode === "create"
              ? `Create ${config.singularTitle}`
              : `Update ${config.singularTitle}`}
          </Typography>
        </div>

        <Link
          href={cancelHref}
          className="inline-flex h-10 w-fit items-center border border-[#d6d6d2] px-4 font-55-roman text-xs tracking-[0.06em] text-[#202020] uppercase transition-colors hover:border-[#202020]"
        >
          Cancel
        </Link>
      </div>

      {submitError && (
        <div
          role="alert"
          className="border-l-2 border-[#6b1720] bg-[#fef8f5] px-4 py-3 font-45-light text-sm text-[#6b1720]"
        >
          {submitError}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="max-w-3xl space-y-6 border border-[#e5e5e2] bg-white p-6 sm:p-8"
      >
        {config.fields.map((field) => {
          const isRequired =
            mode === "create" ? field.requiredOnCreate : field.requiredOnEdit;
          const errorMsg = fieldErrors[field.name];
          const existingPreview = field.previewKey
            ? initialRecord?.[field.previewKey]
            : undefined;

          if (field.type === "file") {
            return (
              <SingleFileDropzone
                key={field.name}
                id={`field-${field.name}`}
                label={field.label}
                required={isRequired}
                helperText={field.helperText}
                errorMsg={errorMsg}
                disabled={submitting}
                file={singleFiles[field.name]}
                existingUrl={
                  typeof existingPreview === "string" ? existingPreview : undefined
                }
                removedExisting={Boolean(removedExisting[field.name])}
                onChange={(file) => {
                  setSingleFiles((prev) => ({ ...prev, [field.name]: file }));
                  if (file) {
                    setRemovedExisting((prev) => ({ ...prev, [field.name]: false }));
                  }
                  if (errorMsg) {
                    setFieldErrors((prev) => ({ ...prev, [field.name]: "" }));
                  }
                }}
                onRemoveExisting={() => {
                  setRemovedExisting((prev) => ({ ...prev, [field.name]: true }));
                }}
              />
            );
          }

          if (field.type === "multifile") {
            const removedSet = new Set(removedGalleryUrls[field.name] ?? []);
            const existingGallery = Array.isArray(existingPreview)
              ? existingPreview.filter(
                  (u): u is string => typeof u === "string" && !removedSet.has(u),
                )
              : [];

            return (
              <MultiFileDropzone
                key={field.name}
                id={`field-${field.name}`}
                label={field.label}
                helperText={field.helperText}
                disabled={submitting}
                files={multiFiles[field.name] ?? []}
                existingUrls={existingGallery}
                onChange={(files) =>
                  setMultiFiles((prev) => ({ ...prev, [field.name]: files }))
                }
                onRemoveFile={(idx) =>
                  setMultiFiles((prev) => ({
                    ...prev,
                    [field.name]: (prev[field.name] ?? []).filter((_, i) => i !== idx),
                  }))
                }
                onRemoveExistingUrl={(url) =>
                  setRemovedGalleryUrls((prev) => ({
                    ...prev,
                    [field.name]: [...(prev[field.name] ?? []), url],
                  }))
                }
              />
            );
          }

          return (
            <div key={field.name}>
              <label
                htmlFor={`field-${field.name}`}
                className="block font-55-roman text-sm text-[#202020]"
              >
                {field.label}
                {isRequired && " *"}
              </label>

              {field.type === "richtext" ? (
                <RichTextEditor
                  id={`field-${field.name}`}
                  disabled={submitting}
                  placeholder={field.placeholder}
                  hasError={Boolean(errorMsg)}
                  value={textValues[field.name] ?? ""}
                  onChange={(html) => {
                    setTextValues((prev) => ({ ...prev, [field.name]: html }));
                    if (errorMsg) {
                      setFieldErrors((prev) => ({ ...prev, [field.name]: "" }));
                    }
                  }}
                />
              ) : field.type === "textarea" ? (
                <textarea
                  id={`field-${field.name}`}
                  rows={4}
                  disabled={submitting}
                  placeholder={field.placeholder}
                  value={textValues[field.name] ?? ""}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setTextValues((prev) => {
                      const next = { ...prev, [field.name]: nextVal };
                      if ((field.name === "title" || field.name === "name") && hasSlugField && !slugManuallyEdited) {
                        next.slug = toSlug(nextVal);
                      }
                      return next;
                    });
                    if (field.name === "slug") {
                      setSlugManuallyEdited(nextVal.trim().length > 0);
                    }
                    if (errorMsg) {
                      setFieldErrors((prev) => ({ ...prev, [field.name]: "" }));
                    }
                  }}
                  className={cn(
                    "mt-2 w-full border border-[#d6d6d2] bg-white p-3 font-45-light text-sm text-[#202020] placeholder:text-[#8e8e8e] focus:border-[#202020] focus:outline-none",
                    errorMsg && "border-[#6b1720]",
                  )}
                />
              ) : field.type === "select" ? (
                (() => {
                  const baseOptions = field.optionsEndpoint
                    ? (dynamicOptions[field.name] ?? [])
                    : (field.options ?? []);
                  const currentVal = textValues[field.name] ?? "";
                  const hasCurrent =
                    Boolean(currentVal) &&
                    !baseOptions.some((opt) => opt.value === currentVal);

                  return (
                    <div className="mt-2 space-y-2">
                      <div className="flex items-center gap-2">
                        <select
                          id={`field-${field.name}`}
                          disabled={submitting}
                          value={currentVal}
                          onChange={(e) => {
                            const nextVal = e.target.value;
                            setTextValues((prev) => ({ ...prev, [field.name]: nextVal }));
                            if (errorMsg) {
                              setFieldErrors((prev) => ({ ...prev, [field.name]: "" }));
                            }
                          }}
                          className={cn(
                            "h-11 flex-1 border border-[#d6d6d2] bg-white px-3 font-45-light text-sm text-[#202020] focus:border-[#202020] focus:outline-none",
                            errorMsg && "border-[#6b1720]",
                          )}
                        >
                          {field.optionsEndpoint && (
                            <option value="">
                              {field.placeholder ?? `Select ${field.label}`}
                            </option>
                          )}
                          {hasCurrent && (
                            <option value={currentVal}>{currentVal}</option>
                          )}
                          {baseOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        {field.optionsEndpoint && (
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => {
                              setQuickAddField((prev) =>
                                prev === field.name ? null : field.name,
                              );
                              setQuickAddError(null);
                              setQuickAddName("");
                            }}
                            className="h-11 shrink-0 cursor-pointer border border-[#d6d6d2] bg-[#fafaf9] px-3 font-55-roman text-xs tracking-[0.04em] text-[#202020] uppercase transition-colors hover:border-[#202020]"
                          >
                            + Add {field.label}
                          </button>
                        )}
                      </div>

                      {field.optionsEndpoint && quickAddField === field.name && (
                        <div className="border border-[#e5e5e2] bg-[#fafaf9] p-3">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={quickAddName}
                              disabled={quickAddBusy}
                              onChange={(e) => setQuickAddName(e.target.value)}
                              placeholder={`New ${field.label.toLowerCase()} name...`}
                              className="h-9 flex-1 border border-[#d6d6d2] bg-white px-3 font-45-light text-sm text-[#202020] focus:border-[#202020] focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={quickAddBusy || !quickAddName.trim()}
                              onClick={() => void handleQuickAddCategory(field)}
                              className="h-9 cursor-pointer bg-[#6b1720] px-3 font-55-roman text-xs text-white uppercase disabled:opacity-50"
                            >
                              {quickAddBusy ? "Adding..." : "Save"}
                            </button>
                            <button
                              type="button"
                              disabled={quickAddBusy}
                              onClick={() => {
                                setQuickAddField(null);
                                setQuickAddError(null);
                              }}
                              className="h-9 cursor-pointer border border-[#d6d6d2] bg-white px-3 font-55-roman text-xs text-[#202020] uppercase"
                            >
                              Cancel
                            </button>
                          </div>
                          {quickAddError && (
                            <p className="mt-1.5 font-45-light text-xs text-[#6b1720]">
                              {quickAddError}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()
              ) : (
                <input
                  id={`field-${field.name}`}
                  type={field.type}
                  min={field.min}
                  step={field.step}
                  disabled={submitting}
                  placeholder={field.placeholder}
                  value={textValues[field.name] ?? ""}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setTextValues((prev) => {
                      const next = { ...prev, [field.name]: nextVal };
                      if ((field.name === "title" || field.name === "name") && hasSlugField && !slugManuallyEdited) {
                        next.slug = toSlug(nextVal);
                      }
                      return next;
                    });
                    if (field.name === "slug") {
                      setSlugManuallyEdited(nextVal.trim().length > 0);
                    }
                    if (errorMsg) {
                      setFieldErrors((prev) => ({ ...prev, [field.name]: "" }));
                    }
                  }}
                  className={cn(
                    "mt-2 h-11 w-full border border-[#d6d6d2] bg-white px-3 font-45-light text-sm text-[#202020] placeholder:text-[#8e8e8e] focus:border-[#202020] focus:outline-none",
                    errorMsg && "border-[#6b1720]",
                  )}
                />
              )}

              {field.helperText && (
                <p className="mt-1 font-45-light text-xs text-[#626260]">
                  {field.helperText}
                </p>
              )}
              {errorMsg && (
                <p className="mt-1 font-45-light text-xs text-[#6b1720]">{errorMsg}</p>
              )}
            </div>
          );
        })}

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 cursor-pointer items-center justify-center bg-[#6b1720] px-6 font-55-roman text-xs tracking-[0.06em] text-white uppercase transition-colors hover:bg-[#531118] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting
              ? "Saving..."
              : mode === "create"
                ? `Create ${config.singularTitle}`
                : "Save Changes"}
          </button>

          <Link
            href={cancelHref}
            className="inline-flex h-11 items-center border border-[#d6d6d2] px-5 font-55-roman text-xs tracking-[0.06em] text-[#202020] uppercase transition-colors hover:border-[#202020]"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
