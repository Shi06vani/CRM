"use client";

import { useState, type FormEvent } from "react";
import { sumInsuredLabel } from "@/lib/insurance";
import { useStore } from "@/lib/store";
import {
  INSURANCE_TYPES,
  INSURERS,
  LEAD_SOURCES,
  LEAD_STAGES,
  PAYMENT_MODES,
  POLICY_STATUSES,
  type Customer,
  type InsuranceType,
  type Lead,
  type LeadSource,
  type LeadStage,
  type PaymentMode,
  type Policy,
  type PolicyStatus,
} from "@/lib/types";
import { nextDueDate, todayISO } from "@/lib/utils";
import { first, normalizePhone, rules, useFormValidation, type Errors } from "@/lib/validation";
import { Button, Field, FormErrorSummary, Input, Modal, Select, Textarea } from "./ui";

const num = (v: string) => (v === "" ? undefined : Number(v));
const submitForm = (e: FormEvent) => e.currentTarget as HTMLFormElement;

/* ---------------- Lead ---------------- */

export function LeadFormModal({ open, onClose, lead }: { open: boolean; onClose: () => void; lead?: Lead }) {
  const { leads, addLead, updateLead, deleteLead } = useStore();
  const [f, setF] = useState(() => ({
    name: lead?.name ?? "",
    phone: lead?.phone ?? "",
    type: (lead?.type ?? "Health") as InsuranceType,
    budget: lead?.budget?.toString() ?? "",
    familySize: lead?.familySize?.toString() ?? "",
    source: (lead?.source ?? "Call") as LeadSource,
    stage: (lead?.stage ?? "Enquiry") as LeadStage,
    nextFollowUp: lead?.nextFollowUp ?? todayISO(),
    vehicleNo: lead?.vehicleNo ?? "",
    notes: lead?.notes ?? "",
  }));
  const set = (k: keyof typeof f, v: string) => setF((s) => ({ ...s, [k]: v }));
  const isOpenStage = f.stage !== "Policy Issued" && f.stage !== "Lost";

  const { errors, count, check } = useFormValidation(
    (): Errors<"name" | "phone" | "budget" | "familySize" | "vehicleNo" | "nextFollowUp" | "notes"> => ({
      name: rules.name(f.name),
      phone: first(
        rules.phone(f.phone),
        leads.some((l) => l.id !== lead?.id && normalizePhone(l.phone) === normalizePhone(f.phone)) ? "A lead with this mobile number already exists" : undefined
      ),
      budget: rules.number(f.budget, "Budget", { min: 0, max: 10_000_000 }),
      familySize: f.type === "Motor" ? undefined : rules.number(f.familySize, "Family members", { min: 1, max: 20 }),
      vehicleNo: f.type === "Motor" ? rules.vehicle(f.vehicleNo) : undefined,
      // Only a new follow-up date must be today or later; an old one on an existing lead is allowed
      nextFollowUp: isOpenStage && f.nextFollowUp !== lead?.nextFollowUp ? rules.notPast(f.nextFollowUp, "Follow-up date") : undefined,
      notes: f.notes.length > 500 ? "Notes can be at most 500 characters" : undefined,
    })
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!check(submitForm(e))) return;
    const data = {
      name: f.name.trim(),
      phone: normalizePhone(f.phone),
      type: f.type,
      budget: num(f.budget),
      familySize: f.type === "Motor" ? undefined : num(f.familySize),
      source: f.source,
      stage: f.stage,
      nextFollowUp: f.nextFollowUp || undefined,
      vehicleNo: f.type === "Motor" ? f.vehicleNo.trim().toUpperCase() || undefined : undefined,
      notes: f.notes.trim() || undefined,
    };
    if (lead) updateLead(lead.id, data);
    else addLead(data);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={lead ? "Edit Lead" : "New Lead"}
      footer={
        <>
          {lead && (
            <Button
              variant="danger-soft"
              className="mr-auto"
              onClick={() => {
                if (confirm("Delete this lead?")) {
                  deleteLead(lead.id);
                  onClose();
                }
              }}
            >
              Delete
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="lead-form">
            Save Lead
          </Button>
        </>
      }
    >
      <FormErrorSummary count={count} />
      <form id="lead-form" onSubmit={submit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Name" required error={errors.name}>
          <Input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Customer name" maxLength={60} />
        </Field>
        <Field label="Mobile" required error={errors.phone}>
          <Input value={f.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" placeholder="10 digit number" maxLength={15} />
        </Field>
        <Field label="Insurance type">
          <Select value={f.type} onChange={(e) => set("type", e.target.value)} options={INSURANCE_TYPES} />
        </Field>
        <Field label="Source">
          <Select value={f.source} onChange={(e) => set("source", e.target.value)} options={LEAD_SOURCES} />
        </Field>
        <Field label="Budget (₹ / year)" error={errors.budget}>
          <Input type="number" min={0} value={f.budget} onChange={(e) => set("budget", e.target.value)} placeholder="e.g. 20000" />
        </Field>
        {f.type === "Motor" ? (
          <Field label="Vehicle number" error={errors.vehicleNo}>
            <Input value={f.vehicleNo} onChange={(e) => set("vehicleNo", e.target.value.toUpperCase())} placeholder="RJ14 AB 1234" maxLength={15} />
          </Field>
        ) : (
          <Field label="Family members" error={errors.familySize}>
            <Input type="number" min={1} max={20} value={f.familySize} onChange={(e) => set("familySize", e.target.value)} placeholder="e.g. 4" />
          </Field>
        )}
        <Field label="Stage">
          <Select value={f.stage} onChange={(e) => set("stage", e.target.value)} options={LEAD_STAGES} />
        </Field>
        <Field label="Next follow-up" error={errors.nextFollowUp}>
          <Input type="date" value={f.nextFollowUp} min={isOpenStage ? todayISO() : undefined} onChange={(e) => set("nextFollowUp", e.target.value)} />
        </Field>
        <Field label="Notes" className="sm:col-span-2" error={errors.notes} hint={`${f.notes.length}/500`}>
          <Textarea value={f.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Requirement, existing policy, etc." maxLength={500} />
        </Field>
      </form>
    </Modal>
  );
}

/* ---------------- Customer ---------------- */

export function CustomerFormModal({
  open,
  onClose,
  customer,
  initial,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  customer?: Customer;
  initial?: Partial<Customer>;
  onCreated?: (id: string) => void;
}) {
  const { customers, addCustomer, updateCustomer } = useStore();
  const src = customer ?? initial;
  const [f, setF] = useState(() => ({
    name: src?.name ?? "",
    phone: src?.phone ?? "",
    email: src?.email ?? "",
    dob: src?.dob ?? "",
    city: src?.city ?? "",
    address: src?.address ?? "",
    occupation: src?.occupation ?? "",
    nominee: src?.nominee ?? "",
  }));
  const set = (k: keyof typeof f, v: string) => setF((s) => ({ ...s, [k]: v }));

  const { errors, count, check } = useFormValidation((): Errors<"name" | "phone" | "email" | "dob" | "city" | "nominee"> => ({
    name: rules.name(f.name, "Full name"),
    phone: first(
      rules.phone(f.phone),
      customers.some((c) => c.id !== customer?.id && normalizePhone(c.phone) === normalizePhone(f.phone))
        ? "A customer with this mobile number already exists"
        : undefined
    ),
    email: rules.email(f.email),
    dob: rules.dob(f.dob),
    city: f.city.trim() && !/^[A-Za-z .-]+$/.test(f.city.trim()) ? "City can only contain letters" : undefined,
    nominee: rules.minLength(f.nominee, 2, "Nominee"),
  }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!check(submitForm(e))) return;
    const data = {
      name: f.name.trim(),
      phone: normalizePhone(f.phone),
      email: f.email.trim().toLowerCase() || undefined,
      dob: f.dob || undefined,
      city: f.city.trim() || undefined,
      address: f.address.trim() || undefined,
      occupation: f.occupation.trim() || undefined,
      nominee: f.nominee.trim() || undefined,
    };
    if (customer) updateCustomer(customer.id, data);
    else onCreated?.(addCustomer(data));
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={customer ? "Edit Customer" : "New Customer"}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="customer-form">
            Save Customer
          </Button>
        </>
      }
    >
      <FormErrorSummary count={count} />
      <form id="customer-form" onSubmit={submit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Full name" required error={errors.name}>
          <Input value={f.name} onChange={(e) => set("name", e.target.value)} maxLength={60} />
        </Field>
        <Field label="Mobile" required error={errors.phone}>
          <Input value={f.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" maxLength={15} placeholder="10 digit number" />
        </Field>
        <Field label="Date of birth" error={errors.dob}>
          <Input type="date" value={f.dob} max={todayISO()} onChange={(e) => set("dob", e.target.value)} />
        </Field>
        <Field label="Email" error={errors.email}>
          <Input type="email" value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="name@example.com" />
        </Field>
        <Field label="City" error={errors.city}>
          <Input value={f.city} onChange={(e) => set("city", e.target.value)} maxLength={40} />
        </Field>
        <Field label="Occupation">
          <Input value={f.occupation} onChange={(e) => set("occupation", e.target.value)} maxLength={40} />
        </Field>
        <Field label="Address" className="sm:col-span-2">
          <Input value={f.address} onChange={(e) => set("address", e.target.value)} maxLength={150} />
        </Field>
        <Field label="Nominee" className="sm:col-span-2" hint="Name and relation, e.g. Sunita Sharma (Wife)" error={errors.nominee}>
          <Input value={f.nominee} onChange={(e) => set("nominee", e.target.value)} maxLength={60} />
        </Field>
      </form>
    </Modal>
  );
}

/* ---------------- Policy ---------------- */

export function PolicyFormModal({
  open,
  onClose,
  policy,
  customerId,
}: {
  open: boolean;
  onClose: () => void;
  policy?: Policy;
  customerId?: string;
}) {
  const { customers, policies, addPolicy, updatePolicy } = useStore();
  const [f, setF] = useState(() => ({
    customerId: policy?.customerId ?? customerId ?? "",
    type: (policy?.type ?? "Health") as InsuranceType,
    insurer: policy?.insurer ?? "",
    product: policy?.product ?? "",
    policyNumber: policy?.policyNumber ?? "",
    sumInsured: policy?.sumInsured?.toString() ?? "",
    premium: policy?.premium?.toString() ?? "",
    paymentMode: (policy?.paymentMode ?? "Yearly") as PaymentMode,
    startDate: policy?.startDate ?? todayISO(),
    endDate: policy?.endDate ?? nextDueDate(todayISO(), "Yearly"),
    status: (policy?.status ?? "Active") as PolicyStatus,
    vehicleNo: policy?.vehicleNo ?? "",
    ncb: policy?.ncb?.toString() ?? "",
  }));
  const [endTouched, setEndTouched] = useState(!!policy);

  const set = (k: keyof typeof f, v: string) =>
    setF((s) => {
      const next = { ...s, [k]: v };
      // Auto-calculate the next due date unless the user typed one
      if (!endTouched && (k === "startDate" || k === "paymentMode") && next.startDate) {
        next.endDate = nextDueDate(next.startDate, next.paymentMode as PaymentMode);
      }
      return next;
    });

  const isMotor = f.type === "Motor";
  const coverLabel = sumInsuredLabel(f.type);

  const { errors, count, check } = useFormValidation(
    (): Errors<"customerId" | "insurer" | "product" | "policyNumber" | "sumInsured" | "premium" | "startDate" | "endDate" | "vehicleNo"> => ({
      customerId: rules.required(f.customerId, "Customer"),
      insurer: rules.required(f.insurer, "Insurance company"),
      product: first(rules.required(f.product, "Plan / product name"), rules.minLength(f.product, 2, "Plan / product name")),
      policyNumber: first(
        rules.required(f.policyNumber, "Policy number"),
        f.policyNumber.trim() && !/^[A-Za-z0-9/\-]{4,30}$/.test(f.policyNumber.trim()) ? "Use 4-30 letters, numbers, / or -" : undefined,
        policies.some((p) => p.id !== policy?.id && p.policyNumber.trim().toLowerCase() === f.policyNumber.trim().toLowerCase())
          ? "This policy number is already added"
          : undefined
      ),
      sumInsured: rules.number(f.sumInsured, coverLabel, { required: true, min: 1000, max: 1_000_000_000 }),
      premium: first(
        rules.number(f.premium, "Premium", { required: true, min: 1, max: 100_000_000 }),
        Number(f.premium) > 0 && Number(f.sumInsured) > 0 && Number(f.premium) >= Number(f.sumInsured) ? `Premium should be less than ${coverLabel}` : undefined
      ),
      startDate: rules.required(f.startDate, "Start date"),
      endDate: first(rules.required(f.endDate, "Renewal / due date"), rules.after(f.endDate, f.startDate, "Renewal / due date", "start date")),
      vehicleNo: isMotor ? rules.vehicle(f.vehicleNo, true) : undefined,
    })
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!check(submitForm(e))) return;
    const data = {
      customerId: f.customerId,
      type: f.type,
      insurer: f.insurer.trim(),
      product: f.product.trim(),
      policyNumber: f.policyNumber.trim().toUpperCase(),
      sumInsured: Number(f.sumInsured),
      premium: Number(f.premium),
      paymentMode: f.paymentMode,
      startDate: f.startDate,
      endDate: f.endDate,
      status: f.status,
      vehicleNo: isMotor ? f.vehicleNo.trim().toUpperCase() || undefined : undefined,
      ncb: isMotor ? num(f.ncb) : undefined,
    };
    if (policy) updatePolicy(policy.id, data);
    else addPolicy(data);
    onClose();
  };

  const isPremiumType = f.type === "Life" || f.type === "Term";

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={policy ? "Edit Policy" : "Add Policy"}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="policy-form">
            Save Policy
          </Button>
        </>
      }
    >
      <FormErrorSummary count={count} />
      <form id="policy-form" onSubmit={submit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Customer" required className="sm:col-span-2 lg:col-span-1" error={errors.customerId}>
          <Select
            value={f.customerId}
            onChange={(e) => set("customerId", e.target.value)}
            disabled={!!customerId && !policy}
            placeholder="Select customer"
            options={customers.map((c) => ({ value: c.id, label: `${c.name} (${c.phone})` }))}
          />
        </Field>
        <Field label="Insurance type" required>
          <Select value={f.type} onChange={(e) => set("type", e.target.value)} options={INSURANCE_TYPES} />
        </Field>
        <Field label="Insurance company" required error={errors.insurer}>
          <Input list="insurers" value={f.insurer} onChange={(e) => set("insurer", e.target.value)} placeholder="Select or type" maxLength={40} />
          <datalist id="insurers">
            {INSURERS.map((i) => (
              <option key={i} value={i} />
            ))}
          </datalist>
        </Field>
        <Field label="Plan / product name" required error={errors.product}>
          <Input value={f.product} onChange={(e) => set("product", e.target.value)} maxLength={60} />
        </Field>
        <Field label="Policy number" required error={errors.policyNumber}>
          <Input value={f.policyNumber} onChange={(e) => set("policyNumber", e.target.value)} maxLength={30} />
        </Field>
        <Field label={`${coverLabel} (₹)`} required error={errors.sumInsured}>
          <Input type="number" min={0} value={f.sumInsured} onChange={(e) => set("sumInsured", e.target.value)} />
        </Field>
        <Field label="Premium (₹)" required error={errors.premium}>
          <Input type="number" min={0} value={f.premium} onChange={(e) => set("premium", e.target.value)} />
        </Field>
        <Field label="Payment mode">
          <Select value={f.paymentMode} onChange={(e) => set("paymentMode", e.target.value)} options={PAYMENT_MODES} />
        </Field>
        <Field label="Status">
          <Select value={f.status} onChange={(e) => set("status", e.target.value)} options={POLICY_STATUSES} />
        </Field>
        <Field label="Start date" required error={errors.startDate}>
          <Input type="date" value={f.startDate} onChange={(e) => set("startDate", e.target.value)} />
        </Field>
        <Field
          label={isPremiumType ? "Next premium due" : "Renewal / expiry date"}
          required
          error={errors.endDate}
          hint={endTouched ? undefined : "Auto-calculated from start date and payment mode"}
        >
          <Input
            type="date"
            value={f.endDate}
            min={f.startDate || undefined}
            onChange={(e) => {
              setEndTouched(true);
              set("endDate", e.target.value);
            }}
          />
        </Field>
        {isMotor && (
          <>
            <Field label="Vehicle number" required error={errors.vehicleNo}>
              <Input value={f.vehicleNo} onChange={(e) => set("vehicleNo", e.target.value.toUpperCase())} placeholder="RJ14 AB 1234" maxLength={15} />
            </Field>
            <Field label="NCB %">
              <Select value={f.ncb} onChange={(e) => set("ncb", e.target.value)} placeholder="-" options={["0", "20", "25", "35", "45", "50"]} />
            </Field>
          </>
        )}
      </form>
    </Modal>
  );
}
