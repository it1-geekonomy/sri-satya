"use client";

import { Typography } from "@/lib/Typography";
import { cn } from "@/lib/cn";
import { CONTACT_CONTENT, CONTACT_FORM_FIELDS } from "@/domains/contacus/constants/contact";
import FormField from "./FormField";
import { useContactForm } from "../constants/useContactForm";

const { form: content } = CONTACT_CONTENT;
const fullRow = "sm:col-span-2 lg:col-span-1";

export default function ContactForm() {
  const { status, errors, handleBlur, handleChange, handleSubmit } = useContactForm();
  const submitting = status === "submitting";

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
            onBlur={handleBlur(field.id)}
            onChange={handleChange(field.id)}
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
            className="inline-flex h-[47px] w-fit items-center gap-2.5 border border-black px-4 font-55-roman uppercase text-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? content.submitting : content.submit}
            <span aria-hidden="true">&rarr;</span>
          </Typography>
        </div>

        {(status === "success" || status === "error") && (
          <Typography
            as="p"
            variant="body-4"
            role="status"
            aria-live="polite"
            className={cn(
              "font-45-light tracking-normal",
              fullRow,
              status === "success" ? "text-[#202020]" : "text-[#6B1720]",
            )}
          >
            {content[status]}
          </Typography>
        )}
      </form>
    </div>
  );
}