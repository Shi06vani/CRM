import type { Customer, InsuranceType, Policy, PolicyStatus } from "./types";
import { daysUntil, formatDate, formatINR } from "./utils";

/** Grace period after expiry before a policy counts as lapsed */
export const GRACE_DAYS = 30;
/** How far ahead the renewals screen looks */
export const RENEWAL_WINDOW = 60;

/** Status after accounting for expiry beyond grace period */
export function effectiveStatus(p: Policy): PolicyStatus {
  if (p.status === "Active" && daysUntil(p.endDate) < -GRACE_DAYS) return "Lapsed";
  return p.status;
}

/** Policies that need renewal action now: within window or in grace period */
export function isRenewalDue(p: Policy) {
  if (p.status !== "Active") return false;
  const days = daysUntil(p.endDate);
  return days >= -GRACE_DAYS && days <= RENEWAL_WINDOW;
}

export function sumInsuredLabel(type: InsuranceType) {
  return type === "Motor" ? "IDV" : "Sum Insured";
}

export function reminderMessage(c: Customer | undefined, p: Policy) {
  const name = c?.name.split(" ")[0] ?? "";
  const days = daysUntil(p.endDate);
  const when = days < 0 ? `${formatDate(p.endDate)} ko expire ho chuki hai` : `${formatDate(p.endDate)} ko renew honi hai`;
  const isPremium = p.type === "Life" || p.type === "Term";
  return (
    `Namaste ${name} ji,\n\n` +
    `Aapki ${p.insurer} ${p.product} policy (No. ${p.policyNumber}) ${when}.\n` +
    `${isPremium ? "Premium" : "Renewal premium"}: ${formatINR(p.premium)}\n` +
    (p.vehicleNo ? `Vehicle: ${p.vehicleNo}\n` : "") +
    `\nSamay par renew karke apna cover continue rakhein. Kisi bhi madad ke liye reply karein.\n\nDhanyavaad`
  );
}

export function birthdayMessage(name: string) {
  return `Happy Birthday ${name.split(" ")[0]} ji! 🎂 Aapko janamdin ki dher saari shubhkamnayein.`;
}
