"use client";

import { useState, type FormEvent } from "react";
import { useStore } from "@/lib/store";
import type { Policy } from "@/lib/types";
import { addMonths, formatDate, formatINR, MODE_MONTHS, todayISO } from "@/lib/utils";
import { first, rules, useFormValidation } from "@/lib/validation";
import { Button, Field, FormErrorSummary, Input, Modal, Select } from "./ui";

export function RenewModal({ policy, onClose }: { policy: Policy; onClose: () => void }) {
  const { renewPolicy } = useStore();
  const [premium, setPremium] = useState(String(policy.premium));
  const [endDate, setEndDate] = useState(addMonths(policy.endDate, MODE_MONTHS[policy.paymentMode]));
  const [ncb, setNcb] = useState(policy.ncb?.toString() ?? "");

  const { errors, count, check } = useFormValidation(() => ({
    premium: first(
      rules.number(premium, "New premium", { required: true, min: 1, max: 100_000_000 }),
      Number(premium) >= policy.sumInsured ? "Premium should be less than the cover amount" : undefined
    ),
    endDate: first(
      rules.required(endDate, "Next renewal date"),
      rules.after(endDate, policy.endDate, "Next renewal date", `the old due date (${formatDate(policy.endDate)})`),
      endDate && endDate <= todayISO() ? "Next renewal date must be in the future" : undefined
    ),
  }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!check(e.currentTarget as HTMLFormElement)) return;
    renewPolicy(policy.id, { premium: Number(premium), endDate, ncb: ncb === "" ? undefined : Number(ncb) });
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Mark as Renewed"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="renew-form" variant="success">
            Confirm Renewal
          </Button>
        </>
      }
    >
      <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
        <p className="font-medium text-slate-900">
          {policy.insurer} {policy.product}
        </p>
        <p className="mt-0.5 text-slate-500">
          No. {policy.policyNumber} · Old premium {formatINR(policy.premium)} · Due {formatDate(policy.endDate)}
        </p>
      </div>
      <FormErrorSummary count={count} />
      <form id="renew-form" onSubmit={submit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="New premium (₹)" required error={errors.premium}>
          <Input type="number" min={1} value={premium} onChange={(e) => setPremium(e.target.value)} />
        </Field>
        <Field label="Next renewal / due date" required error={errors.endDate}>
          <Input type="date" min={policy.endDate} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </Field>
        {policy.type === "Motor" && (
          <Field label="New NCB %">
            <Select value={ncb} onChange={(e) => setNcb(e.target.value)} placeholder="-" options={["0", "20", "25", "35", "45", "50"]} />
          </Field>
        )}
      </form>
    </Modal>
  );
}

const LOST_REASONS = ["Renewed with another agent", "Bought online directly", "Premium too high", "Customer not reachable", "Vehicle sold", "No longer needed", "Other"];

export function LostModal({ policy, onClose }: { policy: Policy; onClose: () => void }) {
  const { updatePolicy } = useStore();
  const [reason, setReason] = useState(LOST_REASONS[0]);
  const [other, setOther] = useState("");

  const { errors, count, check } = useFormValidation(() => ({
    other: reason === "Other" ? first(rules.required(other, "Details"), rules.minLength(other, 3, "Details")) : undefined,
  }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!check(e.currentTarget as HTMLFormElement)) return;
    updatePolicy(policy.id, { renewalStatus: "Lost", lostReason: reason === "Other" ? other.trim() : reason });
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Mark Renewal as Lost"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="lost-form" variant="danger">
            Mark Lost
          </Button>
        </>
      }
    >
      <p className="mb-4 text-sm text-slate-600">
        Why was {policy.insurer} {policy.product} ({policy.policyNumber}) not renewed? This helps in reports.
      </p>
      <FormErrorSummary count={count} />
      <form id="lost-form" onSubmit={submit} noValidate className="space-y-3">
        <Field label="Reason" required>
          <Select value={reason} onChange={(e) => setReason(e.target.value)} options={LOST_REASONS} />
        </Field>
        {reason === "Other" && (
          <Field label="Details" required error={errors.other}>
            <Input value={other} onChange={(e) => setOther(e.target.value)} maxLength={120} placeholder="What happened?" />
          </Field>
        )}
      </form>
    </Modal>
  );
}
