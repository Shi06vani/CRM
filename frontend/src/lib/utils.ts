import type { PaymentMode } from "./types";

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}`;
}

/** Local date as YYYY-MM-DD */
export function toISO(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseISO(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export const todayISO = () => toISO(new Date());

export function addDays(iso: string, n: number) {
  const d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}

export function addMonths(iso: string, n: number) {
  const d = parseISO(iso);
  d.setMonth(d.getMonth() + n);
  return toISO(d);
}

/** Days from today until the date (negative = past) */
export function daysUntil(iso: string) {
  const ms = parseISO(iso).getTime() - parseISO(todayISO()).getTime();
  return Math.round(ms / 86_400_000);
}

export function formatDate(iso?: string) {
  if (!iso) return "-";
  return parseISO(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function formatINR(n?: number) {
  if (n === undefined || n === null || Number.isNaN(n)) return "-";
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

/** ₹1.2L / ₹3.5Cr style for big numbers */
export function formatINRShort(n: number) {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(1)}Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1)}L`;
  return formatINR(n);
}

export function age(dob?: string) {
  if (!dob) return undefined;
  const b = parseISO(dob);
  const t = new Date();
  let a = t.getFullYear() - b.getFullYear();
  if (t.getMonth() < b.getMonth() || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) a--;
  return a;
}

/** Days until the next birthday (0 = today) */
export function daysToBirthday(dob: string) {
  const b = parseISO(dob);
  const t = parseISO(todayISO());
  const next = new Date(t.getFullYear(), b.getMonth(), b.getDate());
  if (next < t) next.setFullYear(t.getFullYear() + 1);
  return Math.round((next.getTime() - t.getTime()) / 86_400_000);
}

export const MODE_MONTHS: Record<PaymentMode, number> = {
  Yearly: 12,
  "Half-yearly": 6,
  Quarterly: 3,
  Monthly: 1,
};

/** Premium converted to a yearly figure */
export function annualPremium(premium: number, mode: PaymentMode) {
  return premium * (12 / MODE_MONTHS[mode]);
}

/** Next due date = start date + one payment period */
export function nextDueDate(start: string, mode: PaymentMode) {
  return addMonths(start, MODE_MONTHS[mode]);
}

export function whatsappLink(phone: string, message: string) {
  let digits = phone.replace(/\D/g, "");
  if (digits.length === 10) digits = "91" + digits;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function downloadCSV(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
