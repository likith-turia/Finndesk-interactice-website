"use client";

import { useState } from "react";

export type FormErrors = Record<string, string>;

export function useFormErrors() {
  const [errors, setErrors] = useState<FormErrors>({});

  /** Runs every rule, sets all resulting errors at once, and returns whether the form is valid. */
  const validate = (rules: Record<string, () => string | null>) => {
    const next: FormErrors = {};
    for (const [field, check] of Object.entries(rules)) {
      const message = check();
      if (message) next[field] = message;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  /** Clears a single field's error — call this from the field's onChange so the message
   * disappears the instant the user starts fixing it, instead of persisting until resubmit. */
  const clear = (field: string) =>
    setErrors((prev) => {
      if (!(field in prev)) return prev;
      const { [field]: _removed, ...rest } = prev;
      return rest;
    });

  const reset = () => setErrors({});

  return { errors, validate, clear, reset };
}
