"use client";

import { ArrowLeft, CheckCircle2, FileText, Mail, MapPin, MessageCircle, Paperclip, Pencil, Phone, Plus, Trash2, Upload, User, Users } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useRef, useState } from "react";
import { CustomerFormModal, PolicyFormModal } from "@/components/forms";
import { Avatar, Badge, Button, ButtonLink, Card, CardHeader, Cell, DetailList, EmptyState, Field, FormErrorSummary, Input, Modal, Select, THead, Table, Td, Th, Tr } from "@/components/ui";
import { effectiveStatus, sumInsuredLabel } from "@/lib/insurance";
import { useStore } from "@/lib/store";
import { POLICY_STATUS_TONE, TYPE_TONE, urgency } from "@/lib/theme";
import { DOC_KINDS, RELATIONS, type DocKind, type Policy, type Relation } from "@/lib/types";
import { age, cn, daysUntil, formatDate, formatINR, todayISO, uid, whatsappLink } from "@/lib/utils";
import { first, rules, useFormValidation } from "@/lib/validation";

const KYC_REQUIRED: DocKind[] = ["Aadhaar", "PAN", "Photo"];

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { customers, policies, updateCustomer } = useStore();
  const customer = customers.find((c) => c.id === id);

  const [editOpen, setEditOpen] = useState(false);
  const [policyModal, setPolicyModal] = useState<Policy | "new" | null>(null);
  const [familyOpen, setFamilyOpen] = useState(false);
  const [docKind, setDocKind] = useState<DocKind>("Aadhaar");
  const fileRef = useRef<HTMLInputElement>(null);
  // Which document type the next picked file belongs to (set right before opening the picker)
  const kindRef = useRef<DocKind>("Aadhaar");

  if (!customer) {
    return (
      <Card>
        <EmptyState title="Customer not found" action={<ButtonLink href="/customers">Back to customers</ButtonLink>} />
      </Card>
    );
  }

  const own = policies.filter((p) => p.customerId === customer.id).sort((a, b) => a.endDate.localeCompare(b.endDate));

  const onFiles = (files: FileList | null) => {
    if (!files?.length) return;
    // Frontend-only for now: we keep the file name; the backend will store the actual file
    const docs = Array.from(files).map((f) => ({ id: uid("d"), name: f.name, kind: kindRef.current, uploadedAt: todayISO() }));
    updateCustomer(customer.id, { documents: [...customer.documents, ...docs] });
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="space-y-6">
      <Link href="/customers" className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> Customers
      </Link>

      {/* Header */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={customer.name} size="lg" />
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">{customer.name}</h1>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
              <span className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" />
                {customer.phone}
              </span>
              {customer.email && (
                <span className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" />
                  {customer.email}
                </span>
              )}
              {customer.city && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  {customer.city}
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href={`tel:${customer.phone}`}>
              <Phone /> Call
            </ButtonLink>
            <ButtonLink href={whatsappLink(customer.phone, `Namaste ${customer.name.split(" ")[0]} ji,`)} variant="whatsapp">
              <MessageCircle /> WhatsApp
            </ButtonLink>
            <Button variant="secondary" onClick={() => setEditOpen(true)}>
              <Pencil /> Edit
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Policies */}
        <Card className="overflow-hidden xl:col-span-2">
          <CardHeader
            title="Policies"
            subtitle={`${own.length} in total`}
            icon={<FileText />}
            action={
              <Button size="sm" onClick={() => setPolicyModal("new")}>
                <Plus /> Add Policy
              </Button>
            }
          />
          {own.length === 0 ? (
            <EmptyState title="No policies yet" text="Add this customer's first policy." />
          ) : (
            <Table>
              <THead>
                <Th>Policy</Th>
                <Th>Type</Th>
                <Th className="text-right">Premium</Th>
                <Th>Renewal / due</Th>
                <Th>Status</Th>
                <Th className="w-12" />
              </THead>
              <tbody className="divide-y divide-slate-100">
                {own.map((p) => {
                  const st = effectiveStatus(p);
                  const days = daysUntil(p.endDate);
                  const u = urgency(days);
                  return (
                    <Tr key={p.id}>
                      <Td>
                        <Cell
                          title={`${p.insurer} ${p.product}`}
                          sub={
                            <>
                              {p.policyNumber} · {sumInsuredLabel(p.type)} {formatINR(p.sumInsured)}
                              {p.vehicleNo && ` · ${p.vehicleNo}`}
                            </>
                          }
                        />
                      </Td>
                      <Td>
                        <Badge tone={TYPE_TONE[p.type]}>{p.type}</Badge>
                      </Td>
                      <Td className="whitespace-nowrap text-right">
                        <p className="font-medium text-slate-900">{formatINR(p.premium)}</p>
                        <p className="text-xs text-slate-500">{p.paymentMode}</p>
                      </Td>
                      <Td className="whitespace-nowrap">
                        <p className="text-slate-700">{formatDate(p.endDate)}</p>
                        {st === "Active" && days <= 60 ? (
                          <Badge tone={u.tone} className="mt-1">
                            {u.label}
                          </Badge>
                        ) : null}
                      </Td>
                      <Td>
                        <Badge tone={POLICY_STATUS_TONE[st]} dot>
                          {st}
                        </Badge>
                      </Td>
                      <Td>
                        <Button size="icon" variant="ghost" onClick={() => setPolicyModal(p)} title="Edit policy" aria-label="Edit policy">
                          <Pencil />
                        </Button>
                      </Td>
                    </Tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </Card>

        {/* Profile */}
        <Card>
          <CardHeader title="Profile" icon={<User />} />
          <DetailList
            items={[
              ["Date of birth", customer.dob ? `${formatDate(customer.dob)} (${age(customer.dob)} yrs)` : "-"],
              ["Occupation", customer.occupation ?? "-"],
              ["Address", customer.address ?? "-"],
              ["Nominee", customer.nominee ?? "-"],
              ["Customer since", formatDate(customer.createdAt)],
            ]}
          />
        </Card>

        {/* Family */}
        <Card className="xl:col-span-2">
          <CardHeader
            title="Family members"
            subtitle="Needed for family floater health plans"
            icon={<Users />}
            action={
              <Button size="sm" variant="secondary" onClick={() => setFamilyOpen(true)}>
                <Plus /> Add member
              </Button>
            }
          />
          {customer.family.length === 0 ? (
            <EmptyState title="No family members added" />
          ) : (
            <ul className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2">
              {customer.family.map((m) => (
                <li key={m.id} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3">
                  <Avatar name={m.name} />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-slate-900">{m.name}</p>
                    <p className="text-xs text-slate-500">
                      {m.relation} · {age(m.dob)} yrs{m.medical && ` · ${m.medical}`}
                    </p>
                  </div>
                  <Button
                    size="icon"
                    variant="danger-ghost"
                    onClick={() => updateCustomer(customer.id, { family: customer.family.filter((x) => x.id !== m.id) })}
                    title="Remove"
                    aria-label="Remove member"
                  >
                    <Trash2 />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Documents */}
        <Card>
          <CardHeader title="KYC & documents" icon={<Paperclip />} />
          <div className="space-y-4 p-5">
            <div className="flex flex-wrap gap-2">
              {KYC_REQUIRED.map((k) => {
                const has = customer.documents.some((d) => d.kind === k);
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      kindRef.current = k;
                      setDocKind(k);
                      fileRef.current?.click();
                    }}
                    title={has ? `${k} uploaded. Click to add another` : `Upload ${k}`}
                    className={cn(
                      "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium ring-1 ring-inset transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400",
                      has
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100"
                        : "border-dashed bg-white text-slate-600 ring-slate-300 hover:bg-brand-50 hover:text-brand-700 hover:ring-brand-300"
                    )}
                  >
                    {has ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Upload className="h-3.5 w-3.5" />}
                    {k}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <Select value={docKind} onChange={(e) => setDocKind(e.target.value as DocKind)} options={DOC_KINDS} className="flex-1" />
              <Button
                variant="secondary"
                onClick={() => {
                  kindRef.current = docKind;
                  fileRef.current?.click();
                }}
              >
                <Upload /> Upload
              </Button>
              <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
            </div>
            {customer.documents.length === 0 ? (
              <p className="text-sm text-slate-500">No documents uploaded.</p>
            ) : (
              <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                {customer.documents.map((d) => (
                  <li key={d.id} className="flex items-center gap-2 px-3 py-2 text-sm">
                    <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-slate-800">{d.name}</p>
                      <p className="text-xs text-slate-500">
                        {d.kind} · {formatDate(d.uploadedAt)}
                      </p>
                    </div>
                    <Button
                      size="icon"
                      variant="danger-ghost"
                      onClick={() => updateCustomer(customer.id, { documents: customer.documents.filter((x) => x.id !== d.id) })}
                      title="Remove"
                      aria-label="Remove document"
                    >
                      <Trash2 />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>
      </div>

      {editOpen && <CustomerFormModal open customer={customer} onClose={() => setEditOpen(false)} />}
      {policyModal && (
        <PolicyFormModal
          key={policyModal === "new" ? "new" : policyModal.id}
          open
          customerId={customer.id}
          policy={policyModal === "new" ? undefined : policyModal}
          onClose={() => setPolicyModal(null)}
        />
      )}
      {familyOpen && (
        <FamilyModal existing={customer.family.map((m) => m.name)} onClose={() => setFamilyOpen(false)} onSave={(m) => updateCustomer(customer.id, { family: [...customer.family, { ...m, id: uid("f") }] })} />
      )}
    </div>
  );
}

function FamilyModal({
  existing,
  onClose,
  onSave,
}: {
  existing: string[];
  onClose: () => void;
  onSave: (m: { name: string; relation: Relation; dob: string; medical?: string }) => void;
}) {
  const [name, setName] = useState("");
  const [relation, setRelation] = useState<Relation>("Spouse");
  const [dob, setDob] = useState("");
  const [medical, setMedical] = useState("");

  const { errors, count, check } = useFormValidation(() => ({
    name: first(
      rules.name(name),
      existing.some((n) => n.trim().toLowerCase() === name.trim().toLowerCase()) ? "This family member is already added" : undefined
    ),
    dob: rules.dob(dob, "Date of birth", true),
    medical: medical.length > 100 ? "Keep it under 100 characters" : undefined,
  }));

  return (
    <Modal
      open
      onClose={onClose}
      title="Add family member"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="family-form">
            Add member
          </Button>
        </>
      }
    >
      <FormErrorSummary count={count} />
      <form
        id="family-form"
        noValidate
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!check(e.currentTarget)) return;
          onSave({ name: name.trim(), relation, dob, medical: medical.trim() || undefined });
          onClose();
        }}
      >
        <Field label="Name" required error={errors.name}>
          <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
        </Field>
        <Field label="Relation" required>
          <Select value={relation} onChange={(e) => setRelation(e.target.value as Relation)} options={RELATIONS} />
        </Field>
        <Field label="Date of birth" required error={errors.dob}>
          <Input type="date" max={todayISO()} value={dob} onChange={(e) => setDob(e.target.value)} />
        </Field>
        <Field label="Medical history" error={errors.medical}>
          <Input value={medical} onChange={(e) => setMedical(e.target.value)} placeholder="e.g. BP, Diabetes" maxLength={100} />
        </Field>
      </form>
    </Modal>
  );
}
