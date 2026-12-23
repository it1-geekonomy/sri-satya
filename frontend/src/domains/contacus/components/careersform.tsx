"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type FormEvent,
} from "react";
import Image from "next/image";
import { Typography } from "@/lib/Typography";
import { cn } from "@/lib/cn";
import {
  CAREERS_CONTENT,
  CAREERS_FORM_FIELDS,
  CONTACT_ERROR_COLOR,
  CONTACT_SUCCESS_COLOR,
  type CONTACT_FORM_FIELDS,
} from "@/domains/contacus/constants/contact";
import {
  ApiError,
  MAX_CV_SIZE,
  collectLeadFields,
  submitLead,
} from "@/lib/api/leadsContact";
import FormField from "./FormField";

const fullRow = "sm:col-span-2 lg:col-span-1";
const SUCCESS_DURATION = 4000; // milliseconds

// Only PDF and Word documents are accepted for the resume
const RESUME_EXTENSIONS = /\.(pdf|doc|docx)$/i;
const RESUME_TOO_LARGE = "Resume must be 5MB or smaller.";

type Field = (typeof CONTACT_FORM_FIELDS)[number];
type InputElement = HTMLInputElement | HTMLTextAreaElement;

// Careers fields have the same shape as the contact fields, so FormField accepts them.
const CAREERS_FIELDS = CAREERS_FORM_FIELDS as unknown as readonly Field[];

const formGrid =
  "mt-[clamp(24px,2.3vw,44px)] grid w-full grid-cols-1 gap-y-[25px] sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-1 lg:gap-x-0";

// Same classes as the label and the input in FormField.tsx
const labelClass = "block font-55-roman leading-6 text-[#202020]";
const fieldBase = cn(
  "block w-full rounded-none border-0 border-b bg-transparent",
  "pb-[9px] pt-[26px] leading-6 tracking-normal",
  "outline-none transition-colors",
);
const fieldBorder = (hasError: boolean) =>
  hasError ? "border-[#D92D20] focus:border-[#D92D20]" : "border-[#C9C9C5] focus:border-black";
const errorClass = "mt-2 font-45-light tracking-normal";

function validate(field: Field, value: string): string | undefined {
  const key = String(field.id).toLowerCase();
  const text = value.trim();
  const required = "required" in field && Boolean(field.required);

  if (!text) return required ? "This field is required." : undefined;
  if (key.includes("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
    return "Please enter a valid email address.";
  }
  if (key.includes("phone") && !/^\+?[\d\s-]{7,15}$/.test(text)) {
    return "Please enter a valid phone number.";
  }
  return undefined;
}

function TrashIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-[clamp(16px,1.2vw,22px)]"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
      <path d="M19 6l-1 14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1L5 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

/* ───────────────────────── Careers form (default export) ───────────────────────── */

export default function CareersForm() {
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [fileName, setFileName] = useState("");
  const resumeRef = useRef<HTMLInputElement>(null);

  // Hide the success message after a few seconds
  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(false), SUCCESS_DURATION);
    return () => clearTimeout(timer);
  }, [success]);

  const clear = (id: string) => {
    setSuccess(false);
    setSubmitError("");
    setErrors((prev) => (prev[id] ? { ...prev, [id]: undefined } : prev));
  };

  const handleBlur = (field: Field) => (event: FocusEvent<InputElement>) => {
    const error = validate(field, event.target.value);
    setErrors((prev) => ({ ...prev, [field.id]: error }));
  };

  // Accept only PDF / DOC / DOCX up to 5MB. A wrong file is rejected and the input is emptied.
  const handleResumeChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setSuccess(false);
    setSubmitError("");

    if (!file) {
      setFileName("");
      return;
    }

    if (!RESUME_EXTENSIONS.test(file.name)) {
      event.target.value = "";
      setFileName("");
      setErrors((prev) => ({ ...prev, resume: CAREERS_CONTENT.errors.resumeType }));
      return;
    }

    if (file.size > MAX_CV_SIZE) {
      event.target.value = "";
      setFileName("");
      setErrors((prev) => ({ ...prev, resume: RESUME_TOO_LARGE }));
      return;
    }

    setFileName(file.name);
    setErrors((prev) => ({ ...prev, resume: undefined }));
  };

  // Dustbin: remove the chosen resume so a new one can be picked
  const handleResumeRemove = () => {
    if (resumeRef.current) resumeRef.current.value = "";
    setFileName("");
    clear("resume");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget; // capture before any await
    const next: Record<string, string | undefined> = {};

    CAREERS_FIELDS.forEach((field) => {
      const input = form.elements.namedItem(String(field.id)) as InputElement | null;
      const error = validate(field, input?.value ?? "");
      if (error) next[field.id] = error;
    });

    const position = (form.elements.namedItem("position") as HTMLInputElement).value.trim();
    if (!position) next.position = CAREERS_CONTENT.errors.position;

    const file = (form.elements.namedItem("resume") as HTMLInputElement).files?.[0];
    if (!file) next.resume = CAREERS_CONTENT.errors.resume;
    else if (!RESUME_EXTENSIONS.test(file.name)) next.resume = CAREERS_CONTENT.errors.resumeType;
    else if (file.size > MAX_CV_SIZE) next.resume = RESUME_TOO_LARGE;

    setErrors(next);
    setSubmitError("");
    setSuccess(false);
    if (Object.keys(next).length > 0 || !file) return;

    const { fullName, email, phone, message } = collectLeadFields(form, CAREERS_FIELDS);

    setSubmitting(true);
    try {
      await submitLead({
        fullName,
        email,
        phone: phone || undefined,
        message,
        inquiryType: "job",
        position,
        cv: file,
      });

      form.reset();
      setFileName("");
      setSuccess(true);
    } catch (err) {
      setSubmitError(
        err instanceof ApiError ? err.message : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const nameField = CAREERS_FIELDS[0];
  const emailField = CAREERS_FIELDS[1];
  const phoneField = CAREERS_FIELDS[2];
  const aboutField = CAREERS_FIELDS[3];

  return (
    <>
      <Typography as="h3" variant="heading-4" className="font-55-roman text-[#202020]">
        {CAREERS_CONTENT.heading}
      </Typography>

      <Typography
        as="p"
        variant="body-3"
        className="mt-2.5 font-45-light tracking-normal text-[#626260]"
      >
        {CAREERS_CONTENT.description}
      </Typography>

      <form noValidate onSubmit={handleSubmit} className={formGrid}>
        {[nameField, emailField, phoneField].map((field) => (
          <FormField
            key={field.id}
            field={field}
            error={errors[field.id]}
            onBlur={handleBlur(field)}
            onChange={() => clear(field.id)}
          />
        ))}

        {/* Position: the applicant types it */}
        <div>
          <Typography
            as="label"
            variant="body-2"
            htmlFor="career-position"
            className={labelClass}
          >
            {CAREERS_CONTENT.positionLabel}
          </Typography>
          <Typography
            as="input"
            variant="body"
            type="text"
            id="career-position"
            name="position"
            placeholder={CAREERS_CONTENT.positionPlaceholder}
            autoComplete="organization-title"
            maxLength={100}
            required
            aria-invalid={errors.position ? true : undefined}
            onChange={() => clear("position")}
            onBlur={(event: FocusEvent<HTMLInputElement>) => {
              const error = event.target.value.trim()
                ? undefined
                : CAREERS_CONTENT.errors.position;
              setErrors((prev) => ({ ...prev, position: error }));
            }}
            className={cn(
              fieldBase,
              fieldBorder(Boolean(errors.position)),
              "font-55-roman text-[#202020]",
              "placeholder:font-45-light placeholder:tracking-normal placeholder:text-[#626260]",
            )}
          />
          {errors.position && (
            <Typography
              as="p"
              variant="body-4"
              role="alert"
              className={errorClass}
              style={{ color: CONTACT_ERROR_COLOR }}
            >
              {errors.position}
            </Typography>
          )}
        </div>

        {/* About */}
        <div className={fullRow}>
          <FormField
            field={aboutField}
            error={errors[aboutField.id]}
            onBlur={handleBlur(aboutField)}
            onChange={() => clear(aboutField.id)}
          />
        </div>

        {/* Resume upload */}
        <div className={fullRow}>
          <input
            ref={resumeRef}
            id="career-resume"
            name="resume"
            type="file"
            accept={CAREERS_CONTENT.resumeAccept}
            className="peer sr-only"
            onChange={handleResumeChange}
          />

          <div className="relative">
            <label
              htmlFor="career-resume"
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center gap-[clamp(4px,0.4vw,8px)] border border-dashed px-4 py-[clamp(16px,1.8vw,32px)] text-center transition-colors",
                "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-black",
                // Leave room for the dustbin so long file names never run under it
                fileName && "px-[clamp(40px,3.2vw,56px)]",
                errors.resume ? "border-[#D92D20]" : "border-[#C9C9C5] hover:border-black",
              )}
            >
              {/* Icon on the left of the text */}
              <span className="flex max-w-full items-center justify-center gap-[clamp(6px,0.6vw,10px)]">
                <Image
                  src={CAREERS_CONTENT.resumeIcon}
                  alt=""
                  width={24}
                  height={24}
                  className="size-[clamp(16px,1.2vw,22px)] shrink-0 object-contain"
                />
                <Typography
                  as="span"
                  variant="body"
                  className="min-w-0 truncate font-55-roman leading-6 tracking-normal text-[#202020]"
                >
                  {fileName || CAREERS_CONTENT.resumeLabel}
                </Typography>
              </span>
              <Typography
                as="span"
                variant="caption-1"
                className="font-45-light tracking-normal text-[#7C8B93] normal-case"
              >
                {CAREERS_CONTENT.resumeHint}
              </Typography>
            </label>

            {/* Red dustbin: shown only after a file is chosen */}
            {fileName && (
              <button
                type="button"
                onClick={handleResumeRemove}
                aria-label={CAREERS_CONTENT.resumeRemoveLabel}
                title={CAREERS_CONTENT.resumeRemoveLabel}
                className="absolute right-[clamp(10px,1vw,16px)] top-1/2 flex -translate-y-1/2 items-center justify-center p-1 transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92D20]"
                style={{ color: CONTACT_ERROR_COLOR }}
              >
                <TrashIcon />
              </button>
            )}
          </div>

          {errors.resume && (
            <Typography
              as="p"
              variant="body-4"
              role="alert"
              className={errorClass}
              style={{ color: CONTACT_ERROR_COLOR }}
            >
              {errors.resume}
            </Typography>
          )}
        </div>

        <div className={cn("flex justify-center sm:justify-start", fullRow)}>
          <Typography
            as="button"
            variant="body-4"
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            className={cn(
              "inline-flex h-[47px] w-fit items-center gap-2.5 border border-black px-4 font-55-roman uppercase text-black",
              // Burgundy hover
              "cursor-pointer transition-colors duration-200 hover:border-[#6B1720] hover:bg-[#6B1720] hover:text-white",
              "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B1720]",
              "disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-black disabled:hover:bg-transparent disabled:hover:text-black",
            )}
          >
            {submitting ? "Submitting..." : CAREERS_CONTENT.submit}
            <span aria-hidden="true">&rarr;</span>
          </Typography>
        </div>

        {submitError && (
          <Typography
            as="p"
            variant="body-4"
            role="alert"
            className={cn("font-45-light tracking-normal", fullRow)}
            style={{ color: CONTACT_ERROR_COLOR }}
          >
            {submitError}
          </Typography>
        )}

        {success && (
          <Typography
            as="p"
            variant="body-4"
            role="status"
            className={cn("font-45-light tracking-normal", fullRow)}
            style={{ color: CONTACT_SUCCESS_COLOR }}
          >
            {CAREERS_CONTENT.success}
          </Typography>
        )}
      </form>
    </>
  );
}