"use client";

import { useEffect, useState, type ChangeEvent, type FocusEvent, type FormEvent } from "react";
import { Typography } from "@/lib/Typography";
import { cn } from "@/lib/cn";
import { CONTACT_CONTENT, CONTACT_FORM_FIELDS } from "@/domains/contacus/constants/contact";
import FormField from "./FormField";

const { form: content } = CONTACT_CONTENT;
const fullRow = "sm:col-span-2 lg:col-span-1";
const SUCCESS_DURATION = 4000; // milliseconds

type Field = (typeof CONTACT_FORM_FIELDS)[number];
type FieldId = Field["id"];
type InputElement = HTMLInputElement | HTMLTextAreaElement;
type Errors = Partial<Record<FieldId, string>>;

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

export default function ContactForm() {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  // Hide the success message after a few seconds
  useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => setSuccess(false), SUCCESS_DURATION);
    return () => clearTimeout(timer);
  }, [success]);

  const handleBlur = (field: Field) => (event: FocusEvent<InputElement>) => {
    const error = validate(field, event.target.value);
    setErrors((prev) => ({ ...prev, [field.id]: error }));
  };

  const handleChange = (field: Field) => (event: ChangeEvent<InputElement>) => {
    const { value } = event.target;
    const id: FieldId = field.id;
    setSuccess(false);
    setErrors((prev) => (prev[id] ? { ...prev, [id]: validate(field, value) } : prev));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const nextErrors: Errors = {};

    CONTACT_FORM_FIELDS.forEach((field) => {
      const id: FieldId = field.id;
      const input = form.elements.namedItem(id) as InputElement | null;
      const error = validate(field, input?.value ?? "");
      if (error) nextErrors[id] = error;
    });

    setErrors(nextErrors);
    setSubmitError(null);
    if (Object.keys(nextErrors).length > 0) {
      setSuccess(false);
      return;
    }

    const getVal = (id: FieldId) =>
      ((form.elements.namedItem(id) as InputElement | null)?.value ?? "").trim();

    const apiBase =
      process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "") ||
      "http://localhost:6061/api";

    setSubmitting(true);
    try {
      const response = await fetch(`${apiBase}/leads-contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: getVal("fullName"),
          email: getVal("email"),
          ...(getVal("phone") ? { phone: getVal("phone") } : {}),
          message: getVal("message"),
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          message?: unknown;
        } | null;
        const msg = Array.isArray(payload?.message)
          ? String(payload.message[0])
          : typeof payload?.message === "string"
            ? payload.message
            : content.error;
        throw new Error(msg);
      }

      setSuccess(true);
      form.reset();
    } catch (err) {
      setSuccess(false);
      setSubmitError(err instanceof Error ? err.message : content.error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={cn(
        "bg-[#F4F4F2] px-6 pb-12 pt-8 sm:px-10",
        "lg:px-[clamp(24px,3.35vw,64px)] lg:pb-[clamp(32px,5.2vw,100px)] lg:pt-[clamp(24px,2.3vw,44px)]",
      )}
    >
      <Typography as="h3" variant="heading-4" className="font-55-roman text-[#202020]">
        {content.heading}
      </Typography>

      <Typography
        as="p"
        variant="body-3"
        className="mt-2.5 font-45-light tracking-normal text-[#626260]"
      >
        {content.description}
      </Typography>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="mt-[clamp(24px,2.3vw,44px)] grid w-full grid-cols-1 gap-y-[25px] sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-1 lg:gap-x-0"
      >
        {CONTACT_FORM_FIELDS.map((field) => (
          <FormField
            key={field.id}
            field={field}
            error={errors[field.id]}
            onBlur={handleBlur(field)}
            onChange={handleChange(field)}
          />
        ))}

        <Typography
          as="p"
          variant="body-4"
          className={cn("font-45-light tracking-normal text-[#626260]", fullRow)}
        >
          {content.privacy}
        </Typography>

        {/* Centered below 640px, left-aligned from 640px up */}
        <div className={cn("flex justify-center sm:justify-start", fullRow)}>
          <Typography
            as="button"
            variant="body-4"
            type="submit"
            disabled={submitting}
            className="inline-flex h-[47px] w-fit cursor-pointer items-center gap-2.5 border border-black px-4 font-55-roman uppercase text-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? content.submitting : content.submit}
            <span aria-hidden="true">&rarr;</span>
          </Typography>
        </div>

        {submitError && (
          <Typography
            as="p"
            variant="body-4"
            role="alert"
            className={cn("font-45-light tracking-normal text-[#D92D20]", fullRow)}
          >
            {submitError}
          </Typography>
        )}

        {success && (
          <Typography
            as="p"
            variant="body-4"
            role="status"
            className={cn("font-45-light tracking-normal text-[#202020]", fullRow)}
          >
            {content.success}
          </Typography>
        )}
      </form>
    </div>
  );
}