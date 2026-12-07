"use client";

import { useEffect, useMemo, useState, type DragEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Typography } from "@/lib/Typography";
import { cn } from "@/lib/cn";
import { getStoredToken } from "../../_lib/auth";
import { cmsCreate, cmsUpdate, type CmsRecord } from "../../_lib/cms-api";
import type { CmsFieldConfig, CmsModuleConfig } from "../../_constants/cms-modules";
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
  onChange: (file: File | null) => void;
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
  onChange,
}: SingleFileDropzoneProps) {
  const [dragging, setDragging] = useState(false);

  const localPreviewUrl = useMemo(() => {
    if (!file) return null;
    return URL.createObjectURL(file);
  }, [file]);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
    };
  }, [localPreviewUrl]);

  const previewUrl = localPreviewUrl ?? existingUrl ?? null;

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    const dropped = event.dataTransfer.files?.[0];
    if (dropped && dropped.type.startsWith("image/")) {
      onChange(dropped);
    }
  };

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
              {file && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    onChange(null);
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
};

function MultiFileDropzone({
  id,
  label,
  helperText,
  disabled,
  files,
  existingUrls,
  onChange,
}: MultiFileDropzoneProps) {
  const [dragging, setDragging] = useState(false);

  const localUrls = useMemo(
    () => files.map((file) => URL.createObjectURL(file)),
    [files],
  );

  useEffect(() => {
    return () => {
      for (const url of localUrls) URL.revokeObjectURL(url);
    };
  }, [localUrls]);

  const previewUrls = localUrls.length > 0 ? localUrls : existingUrls;

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    const dropped = Array.from(event.dataTransfer.files ?? []).filter((f) =>
      f.type.startsWith("image/"),
    );
    if (dropped.length > 0) onChange(dropped);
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
          id={id}
          type="file"
          accept="image/*"
          multiple
          disabled={disabled}
          onChange={(e) => onChange(e.target.files ? Array.from(e.target.files) : [])}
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

      {previewUrls.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2.5">
          {previewUrls.map((url, idx) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={`${url}-${idx}`}
              src={url}
              alt={`${label} ${idx + 1}`}
              className="h-20 w-28 border border-[#e5e5e2] bg-white object-cover"
            />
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
  const [multiFiles, setMultiFiles] = useState<Record<string, File[]>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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
          if (file) payload[field.name] = file;
          continue;
        }
        if (field.type === "multifile") {
          const files = multiFiles[field.name];
          if (files && files.length > 0) payload[field.name] = files;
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
                onChange={(file) => {
                  setSingleFiles((prev) => ({ ...prev, [field.name]: file }));
                  if (errorMsg) {
                    setFieldErrors((prev) => ({ ...prev, [field.name]: "" }));
                  }
                }}
              />
            );
          }

          if (field.type === "multifile") {
            const existingGallery = Array.isArray(existingPreview)
              ? existingPreview.filter((u): u is string => typeof u === "string")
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
                      if (field.name === "title" && hasSlugField && !slugManuallyEdited) {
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
                <select
                  id={`field-${field.name}`}
                  disabled={submitting}
                  value={textValues[field.name] ?? ""}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setTextValues((prev) => {
                      const next = { ...prev, [field.name]: nextVal };
                      if (field.name === "title" && hasSlugField && !slugManuallyEdited) {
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
                  className="mt-2 h-11 w-full border border-[#d6d6d2] bg-white px-3 font-45-light text-sm text-[#202020] focus:border-[#202020] focus:outline-none"
                >
                  {field.options?.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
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
                      if (field.name === "title" && hasSlugField && !slugManuallyEdited) {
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
