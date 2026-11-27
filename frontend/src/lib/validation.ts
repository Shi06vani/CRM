/**
 * VALIDATION: one set of rules for every form.
 * Each rule returns an error message, or undefined when the value is fine.
 * The backend will repeat the same checks later; never trust the browser alone.
 */
import { useState } from "react";
import { age, todayISO } from "./utils";

export type Errors<K extends string = string> = Partial<Record<K, string>>;
type Rule = string | undefined;

/** First failing rule wins */
export const first = (...rules: Rule[]) => rules.find(Boolean);

export const hasErrors = (e: Errors) => Object.values(e).some(Boolean);

/* ---------- Phone ---------- */

/** "+91 98765-43210", "098765 43210" -> "9876543210" (or the raw digits if it doesn't fit) */
export function normalizePhone(v: string) {
  let d = v.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d;
}

export const isValidPhone = (v: string) => /^[6-9]\d{9}$/.test(normalizePhone(v));

/* ---------- Rules ---------- */

export const rules = {
  required: (v: string | undefined, label: string): Rule => (!v || !v.trim() ? `${label} is required` : undefined),

  name: (v: string, label = "Name"): Rule =>
    first(
      rules.required(v, label),
      v.trim().length < 2 ? `${label} must be at least 2 characters` : undefined,
      !/^[A-Za-zऀ-ॿ .'-]+$/.test(v.trim()) ? `${label} can only contain letters and spaces` : undefined
    ),

  phone: (v: string, label = "Mobile number"): Rule =>
    first(rules.required(v, label), !isValidPhone(v) ? "Enter a valid 10-digit Indian mobile number (starts with 6-9)" : undefined),

  email: (v: string): Rule => (v.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "Enter a valid email address" : undefined),

  /** Whole/decimal number within a range. Empty is allowed unless `required`. */
  number: (v: string, label: string, opts: { min?: number; max?: number; required?: boolean } = {}): Rule => {
    if (!v.trim()) return opts.required ? `${label} is required` : undefined;
    const n = Number(v);
    if (Number.isNaN(n)) return `${label} must be a number`;
    if (opts.min !== undefined && n < opts.min) return `${label} must be at least ${opts.min.toLocaleString("en-IN")}`;
    if (opts.max !== undefined && n > opts.max) return `${label} must be at most ${opts.max.toLocaleString("en-IN")}`;
    return undefined;
  },

  dob: (v: string, label = "Date of birth", required = false): Rule => {
    if (!v) return required ? `${label} is required` : undefined;
    if (v > todayISO()) return `${label} can't be in the future`;
    if ((age(v) ?? 0) > 110) return "Please check the year";
    return undefined;
  },

  notPast: (v: string, label: string): Rule => (v && v < todayISO() ? `${label} can't be in the past` : undefined),

  after: (v: string, other: string, label: string, otherLabel: string): Rule =>
    v && other && v <= other ? `${label} must be after ${otherLabel}` : undefined,

  /** Indian vehicle number: RJ14 CD 4521, DL 3C AB 1234, 22 BH 1234 AA */
  vehicle: (v: string, required = false): Rule => {
    const s = v.trim().toUpperCase();
    if (!s) return required ? "Vehicle number is required" : undefined;
    const normal = /^[A-Z]{2}\s?\d{1,2}\s?[A-Z]{0,3}\s?\d{1,4}$/;
    const bharat = /^\d{2}\s?BH\s?\d{4}\s?[A-Z]{1,2}$/;
    return normal.test(s) || bharat.test(s) ? undefined : "Enter a valid vehicle number, e.g. RJ14 CD 4521";
  },

  minLength: (v: string, n: number, label: string): Rule => (v.trim() && v.trim().length < n ? `${label} must be at least ${n} characters` : undefined),
};

/* ---------- Hook ---------- */

/**
 * Errors show only after the first submit, then update live as the user fixes them.
 * `check(form)` returns true when valid; otherwise it focuses the first bad field.
 */
export function useFormValidation<E extends Errors>(validate: () => E) {
  const [submitted, setSubmitted] = useState(false);
  const errors: E = submitted ? validate() : ({} as E);
  const count = Object.values(errors).filter(Boolean).length;

  const check = (form?: HTMLFormElement | null) => {
    setSubmitted(true);
    if (!hasErrors(validate())) return true;
    requestAnimationFrame(() => {
      const el = form?.querySelector<HTMLElement>('[data-invalid="true"] input, [data-invalid="true"] select, [data-invalid="true"] textarea');
      el?.focus();
    });
    return false;
  };

  /** Hide errors again (e.g. after a successful save that keeps the form open) */
  const reset = () => setSubmitted(false);

  return { errors, count, check, reset };
}
