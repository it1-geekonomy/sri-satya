import type { ChangeEventHandler, FocusEventHandler } from "react";
import { Typography } from "@/lib/Typography";
import { cn } from "@/lib/cn";
import {
  CONTACT_ERROR_COLOR,
  type CONTACT_FORM_FIELDS,
} from "@/domains/contacus/constants/contact";

type FieldElement = HTMLInputElement | HTMLTextAreaElement;

type FormFieldProps = {
  field: (typeof CONTACT_FORM_FIELDS)[number];
  error?: string;
  onBlur: FocusEventHandler<FieldElement>;
  onChange: ChangeEventHandler<FieldElement>;
};

const baseClassName = cn(
  "block w-full resize-none rounded-none border-0 border-b bg-transparent",
  "pb-[9px] pt-[26px] font-55-roman leading-6 tracking-normal text-[#202020]",
  "outline-none transition-colors",
  "placeholder:font-45-light placeholder:tracking-normal placeholder:text-[#626260]",
);

// Keeps the textarea scrollable but hides the scrollbar in all browsers.
const hiddenScrollbar =
  "overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden";

export default function FormField({ field, error, onBlur, onChange }: FormFieldProps) {
  const { id, label, placeholder, type, autoComplete, required } = field;
  const errorId = `${id}-error`;

  const shared = {
    id,
    name: id,
    required,
    placeholder,
    autoComplete,
    onBlur,
    onChange,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
  } as const;

  const className = cn(
    baseClassName,
    error ? "border-[#D92D20] focus:border-[#D92D20]" : "border-[#C9C9C5] focus:border-black",
  );

  return (
    <div>
      <Typography
        as="label"
        variant="body-2"
        htmlFor={id}
        className="block font-55-roman leading-6 text-[#202020]"
      >
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </Typography>

      {type === "textarea" ? (
        <Typography
          as="textarea"
          variant="body"
          rows={1}
          {...shared}
          className={cn(className, hiddenScrollbar)}
        />
      ) : (
        <Typography as="input" variant="body" type={type} {...shared} className={className} />
      )}

      {error && (
        <Typography
          as="p"
          variant="body-4"
          id={errorId}
          role="alert"
          className="mt-2 font-45-light tracking-normal"
          style={{ color: CONTACT_ERROR_COLOR }}
        >
          {error}
        </Typography>
      )}
    </div>
  );
}