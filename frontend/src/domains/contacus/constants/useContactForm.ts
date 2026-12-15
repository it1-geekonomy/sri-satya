"use client";

import { useState, type ChangeEvent, type FocusEvent, type FormEvent } from "react";
import {
  CONTACT_API_ENDPOINT,
  CONTACT_FORM_FIELDS,
  type ContactFieldId,
} from "@/domains/contacus/constants/contact";
import { validateAll, validateField, type FormErrors } from "./contactValidation";

export type FormStatus = "idle" | "submitting" | "success" | "error";
type FieldElement = HTMLInputElement | HTMLTextAreaElement;

export function useContactForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errors, setErrors] = useState<FormErrors>({});

  function check(id: ContactFieldId, value: string) {
    setErrors((prev) => {
      const next = { ...prev };
      const message = validateField(id, value);
      if (message) next[id] = message;
      else delete next[id];
      return next;
    });
  }

  const handleBlur = (id: ContactFieldId) => (e: FocusEvent<FieldElement>) =>
    check(id, e.target.value);

  // Once a field shows an error, re-check while typing so it clears as soon as it's valid.
  const handleChange = (id: ContactFieldId) => (e: ChangeEvent<FieldElement>) => {
    if (errors[id]) check(id, e.target.value);
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const nextErrors = validateAll(values);
    setErrors(nextErrors);

    const firstInvalid = CONTACT_FORM_FIELDS.find(({ id }) => nextErrors[id]);
    if (firstInvalid) {
      setStatus("idle");
      const field = form.elements.namedItem(firstInvalid.id);
      if (field instanceof HTMLElement) field.focus();
      return;
    }

    setStatus("submitting");
    try {
      const response = await fetch(CONTACT_API_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) throw new Error("Request failed");
      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return { status, errors, handleBlur, handleChange, handleSubmit };
}