import {
  CONTACT_FORM_FIELDS,
  CONTACT_VALIDATION as V,
  type ContactFieldId,
} from "@/domains/contacus/constants/contact";

export type FormErrors = Partial<Record<ContactFieldId, string>>;

const lengthError = (v: string, min: number, max: number, label: string) =>
  v.length < min
    ? `${label} must be at least ${min} characters.`
    : v.length > max
      ? `${label} must be ${max} characters or fewer.`
      : "";

export function validateField(id: ContactFieldId, raw: string): string {
  const v = raw.trim();

  switch (id) {
    case "fullName":
      return v ? lengthError(v, V.name.min, V.name.max, "Name") : "Please enter your full name.";

    case "email":
      if (!v) return "Please enter your email address.";
      return V.emailRegex.test(v) ? "" : "Please enter a valid email address.";

    case "phone": {
      if (!v) return ""; // optional
      const digits = v.replace(/\D/g, "").length;
      const valid =
        V.phoneAllowedRegex.test(v) && digits >= V.phone.minDigits && digits <= V.phone.maxDigits;
      return valid ? "" : "Please enter a valid phone number.";
    }

    case "message":
      return v
        ? lengthError(v, V.message.min, V.message.max, "Message")
        : "Please enter your message.";
  }
}

export const validateAll = (values: Record<string, string>): FormErrors =>
  Object.fromEntries(
    CONTACT_FORM_FIELDS.map(({ id }) => [id, validateField(id, values[id] ?? "")]).filter(
      ([, message]) => message,
    ),
  ) as FormErrors;