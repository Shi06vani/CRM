"use client";

import { Pencil, Plus, UserCheck, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ContactActions } from "@/components/ContactActions";
import { CustomerFormModal, LeadFormModal } from "@/components/forms";
import { Badge, Button, Card, Cell, EmptyState, FilterPills, Pagination, PageHeader, SearchInput, Select, StatusSelect, THead, Table, Td, Th, Tr, RowsPerPage, usePagination } from "@/components/ui";
import { useStore } from "@/lib/store";
import { STAGE_TONE, TYPE_TONE } from "@/lib/theme";
import { INSURANCE_TYPES, LEAD_STAGES, type Lead, type LeadStage } from "@/lib/types";
import { cn, formatDate, formatINR, todayISO } from "@/lib/utils";

type StageFilter = "Open" | "All" | LeadStage;

export default function LeadsPage() {
  const { leads, updateLead } = useStore();
  const router = useRouter();
  const [stage, setStage] = useState<StageFilter>("Open");
  const [type, setType] = useState("");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Lead | "new" | null>(null);
  const [converting, setConverting] = useState<Lead | null>(null);
  const today = todayISO();

  const isOpen = (l: Lead) => l.stage !== "Policy Issued" && l.stage !== "Lost";
  const filtered = leads
    .filter((l) => (stage === "All" ? true : stage === "Open" ? isOpen(l) : l.stage === stage))
    .filter((l) => !type || l.type === type)
    .filter((l) => !q || `${l.name} ${l.phone} ${l.vehicleNo ?? ""}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (a.nextFollowUp ?? "9999").localeCompare(b.nextFollowUp ?? "9999"));
  const pg = usePagination(filtered, `${stage}|${type}|${q}`);

  const pills: { value: StageFilter; label: string; count: number }[] = [
    { value: "Open", label: "Open", count: leads.filter(isOpen).length },
    ...LEAD_STAGES.map((s) => ({ value: s as StageFilter, label: s, count: leads.filter((l) => l.stage === s).length })),
    { value: "All", label: "All", count: leads.length },
  ];

  const addButton = (
    <Button onClick={() => setEditing("new")}>
      <Plus /> Add Lead
    </Button>
  );

  return (
    <div>
      <PageHeader title="Leads" subtitle="New enquiries, follow-ups and quotes" icon={<UserPlus />} actions={addButton} />

      <div className="mb-4 space-y-3">
        <FilterPills options={pills} value={stage} onChange={setStage} />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Select value={type} onChange={(e) => setType(e.target.value)} placeholder="All insurance types" options={INSURANCE_TYPES} className="h-9 py-1.5 sm:w-52" />
          <div className="flex items-center gap-3 sm:ml-auto">
            <SearchInput value={q} onChange={setQ} placeholder="Search name, mobile or vehicle no." className="sm:w-80" />
            <RowsPerPage size={pg.size} setSize={pg.setSize} />
          </div>
        </div>
      </div>

      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState icon={<UserPlus />} title="No leads here" text="Add a new enquiry to start tracking it." action={addButton} />
        ) : (
          <Table>
            <THead>
              <Th>Name</Th>
              <Th>Type</Th>
              <Th>Stage</Th>
              <Th>Next follow-up</Th>
              <Th className="text-right">Budget</Th>
              <Th>Source</Th>
              <Th className="text-right">Actions</Th>
            </THead>
            <tbody className="divide-y divide-slate-100">
              {pg.pageItems.map((l) => {
                const late = !!l.nextFollowUp && l.nextFollowUp < today && isOpen(l);
                const isToday = l.nextFollowUp === today && isOpen(l);
                return (
                  <Tr key={l.id}>
                    <Td>
                      <button onClick={() => setEditing(l)} className="text-left">
                        <Cell title={<span className="hover:text-brand-700">{l.name}</span>} sub={`${l.phone}${l.vehicleNo ? ` · ${l.vehicleNo}` : ""}`} />
                      </button>
                    </Td>
                    <Td>
                      <Badge tone={TYPE_TONE[l.type]}>{l.type}</Badge>
                    </Td>
                    <Td>
                      <StatusSelect label="Lead stage" value={l.stage} options={LEAD_STAGES} tone={(v) => STAGE_TONE[v]} onChange={(v) => updateLead(l.id, { stage: v })} />
                    </Td>
                    <Td className="whitespace-nowrap">
                      {l.nextFollowUp && isOpen(l) ? (
                        late ? (
                          <Badge tone="danger" dot>
                            Overdue · {formatDate(l.nextFollowUp)}
                          </Badge>
                        ) : isToday ? (
                          <Badge tone="brand">Today</Badge>
                        ) : (
                          <span className="text-slate-600">{formatDate(l.nextFollowUp)}</span>
                        )
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </Td>
                    <Td className="text-right text-slate-700">{formatINR(l.budget)}</Td>
                    <Td className="text-slate-600">{l.source}</Td>
                    <Td>
                      <div className={cn("flex items-center justify-end gap-1.5")}>
                        {l.stage === "Policy Issued" && (
                          <Button size="sm" variant="success" onClick={() => setConverting(l)}>
                            <UserCheck /> Make customer
                          </Button>
                        )}
                        <ContactActions phone={l.phone} message={`Namaste ${l.name.split(" ")[0]} ji,`} />
                        <Button size="icon" variant="ghost" onClick={() => setEditing(l)} title="Edit" aria-label="Edit lead">
                          <Pencil />
                        </Button>
                      </div>
                    </Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>
        )}
        <Pagination {...pg} noun="leads" />
      </Card>

      {editing && <LeadFormModal key={editing === "new" ? "new" : editing.id} open onClose={() => setEditing(null)} lead={editing === "new" ? undefined : editing} />}
      {converting && (
        <CustomerFormModal
          open
          initial={{ name: converting.name, phone: converting.phone }}
          onClose={() => setConverting(null)}
          onCreated={(id) => router.push(`/customers/${id}`)}
        />
      )}
    </div>
  );
}
