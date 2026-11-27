/**
 * THEME: the only place that decides colours.
 *
 * The app uses 6 standard tones. Pages never pick raw colours (rose, violet, pink...):
 * they ask for a tone, and components turn the tone into classes.
 *
 *   neutral  – default / no special meaning
 *   brand    – primary actions, selection, links
 *   success  – done, active, renewed, money in
 *   warning  – needs attention soon
 *   danger   – overdue, lost, delete
 *   info     – informational
 *
 * To re-brand the app, change the brand-* colours in app/globals.css.
 */
import type { InsuranceType, LeadStage, PolicyStatus, RenewalStatus } from "./types";

export type Tone = "neutral" | "brand" | "success" | "warning" | "danger" | "info";

/** Light background + coloured text (badges, chips, selects) */
export const TONE_SOFT: Record<Tone, string> = {
  neutral: "bg-slate-100 text-slate-700 ring-slate-200",
  brand: "bg-brand-50 text-brand-700 ring-brand-200",
  success: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  warning: "bg-amber-50 text-amber-800 ring-amber-200",
  danger: "bg-red-50 text-red-700 ring-red-200",
  info: "bg-sky-50 text-sky-700 ring-sky-200",
};

/** Filled background + white text (strong emphasis) */
export const TONE_SOLID: Record<Tone, string> = {
  neutral: "bg-slate-700 text-white",
  brand: "bg-brand-600 text-white",
  success: "bg-emerald-600 text-white",
  warning: "bg-amber-500 text-white",
  danger: "bg-red-600 text-white",
  info: "bg-sky-600 text-white",
};

/** Small dots, bars and progress fills */
export const TONE_DOT: Record<Tone, string> = {
  neutral: "bg-slate-400",
  brand: "bg-brand-500",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-red-500",
  info: "bg-sky-500",
};

/** Coloured text (numbers, highlights) */
export const TONE_TEXT: Record<Tone, string> = {
  neutral: "text-slate-900",
  brand: "text-brand-700",
  success: "text-emerald-700",
  warning: "text-amber-700",
  danger: "text-red-700",
  info: "text-sky-700",
};

/** Icon chip (tinted square behind an icon) */
export const TONE_ICON: Record<Tone, string> = {
  neutral: "bg-white text-slate-600 ring-1 ring-inset ring-slate-200",
  brand: "bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-200",
  success: "bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-200",
  warning: "bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-200",
  danger: "bg-red-50 text-red-600 ring-1 ring-inset ring-red-200",
  info: "bg-sky-50 text-sky-600 ring-1 ring-inset ring-sky-200",
};

/* ---------- What each business value looks like ---------- */

export const TYPE_TONE: Record<InsuranceType, Tone> = {
  Health: "success",
  Life: "info",
  Motor: "warning",
  Term: "brand",
};

export const STAGE_TONE: Record<LeadStage, Tone> = {
  Enquiry: "neutral",
  "Need Analysis": "info",
  "Quote Sent": "brand",
  "Follow-up": "warning",
  "Documents Pending": "warning",
  "Policy Issued": "success",
  Lost: "danger",
};

export const RENEWAL_TONE: Record<RenewalStatus, Tone> = {
  Pending: "neutral",
  Reminded: "info",
  "Quote Sent": "brand",
  Lost: "danger",
};

export const POLICY_STATUS_TONE: Record<PolicyStatus, Tone> = {
  Active: "success",
  Lapsed: "danger",
  Cancelled: "neutral",
  Matured: "info",
};

/** How urgent a due date is. Soft tags only: colour shows urgency, text says it plainly. */
export function urgency(days: number): { label: string; tone: Tone; solid: boolean } {
  const d = Math.abs(days);
  const unit = d === 1 ? "day" : "days";
  if (days < 0) return { label: `${d} ${unit} overdue`, tone: "danger", solid: false };
  if (days === 0) return { label: "Due today", tone: "danger", solid: false };
  if (days === 1) return { label: "Due tomorrow", tone: "danger", solid: false };
  if (days <= 7) return { label: `${d} days left`, tone: "danger", solid: false };
  if (days <= 30) return { label: `${d} days left`, tone: "warning", solid: false };
  return { label: `${d} days left`, tone: "neutral", solid: false };
}
