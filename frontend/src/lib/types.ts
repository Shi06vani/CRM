export const INSURANCE_TYPES = ["Health", "Life", "Motor", "Term"] as const;
export type InsuranceType = (typeof INSURANCE_TYPES)[number];

export const LEAD_STAGES = [
  "Enquiry",
  "Need Analysis",
  "Quote Sent",
  "Follow-up",
  "Documents Pending",
  "Policy Issued",
  "Lost",
] as const;
export type LeadStage = (typeof LEAD_STAGES)[number];

export const LEAD_SOURCES = ["Call", "WhatsApp", "Referral", "Walk-in", "Website", "Facebook"] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export interface Lead {
  id: string;
  name: string;
  phone: string;
  type: InsuranceType;
  budget?: number;
  familySize?: number;
  source: LeadSource;
  stage: LeadStage;
  nextFollowUp?: string;
  vehicleNo?: string;
  notes?: string;
  createdAt: string;
}

export const RELATIONS = ["Spouse", "Son", "Daughter", "Father", "Mother", "Other"] as const;
export type Relation = (typeof RELATIONS)[number];

export interface FamilyMember {
  id: string;
  name: string;
  relation: Relation;
  dob: string;
  medical?: string;
}

export const DOC_KINDS = ["Aadhaar", "PAN", "Photo", "RC", "Medical Report", "Policy PDF", "Other"] as const;
export type DocKind = (typeof DOC_KINDS)[number];

export interface CustomerDocument {
  id: string;
  name: string;
  kind: DocKind;
  uploadedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  dob?: string;
  city?: string;
  address?: string;
  occupation?: string;
  nominee?: string;
  family: FamilyMember[];
  documents: CustomerDocument[];
  createdAt: string;
}

export const PAYMENT_MODES = ["Yearly", "Half-yearly", "Quarterly", "Monthly"] as const;
export type PaymentMode = (typeof PAYMENT_MODES)[number];

export const POLICY_STATUSES = ["Active", "Lapsed", "Cancelled", "Matured"] as const;
export type PolicyStatus = (typeof POLICY_STATUSES)[number];

export const RENEWAL_STATUSES = ["Pending", "Reminded", "Quote Sent", "Lost"] as const;
export type RenewalStatus = (typeof RENEWAL_STATUSES)[number];

export interface Policy {
  id: string;
  customerId: string;
  policyNumber: string;
  insurer: string;
  product: string;
  type: InsuranceType;
  sumInsured: number;
  premium: number;
  paymentMode: PaymentMode;
  startDate: string;
  /** Next renewal / premium due date */
  endDate: string;
  status: PolicyStatus;
  renewalStatus: RenewalStatus;
  lostReason?: string;
  vehicleNo?: string;
  ncb?: number;
  renewedCount: number;
  lastRenewedAt?: string;
}

export const TASK_KINDS = ["Call", "Visit", "Documents", "Medical", "Payment", "Other"] as const;
export type TaskKind = (typeof TASK_KINDS)[number];

export interface Task {
  id: string;
  title: string;
  kind: TaskKind;
  due: string;
  done: boolean;
  relatedTo?: string;
}

export const INSURERS = [
  "LIC",
  "HDFC Life",
  "ICICI Prudential",
  "SBI Life",
  "Tata AIA",
  "Star Health",
  "Niva Bupa",
  "Care Health",
  "HDFC Ergo",
  "ICICI Lombard",
  "Bajaj Allianz",
  "Tata AIG",
  "Digit",
];
