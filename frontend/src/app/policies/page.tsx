"use client";

import { Download, FileText, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { PolicyFormModal } from "@/components/forms";
import { Badge, Button, Card, Cell, EmptyState, Pagination, PageHeader, SearchInput, Select, THead, Table, Td, Th, Tr, RowsPerPage, usePagination } from "@/components/ui";
import { effectiveStatus } from "@/lib/insurance";
import { useStore } from "@/lib/store";
import { POLICY_STATUS_TONE, TYPE_TONE, urgency } from "@/lib/theme";
import { INSURANCE_TYPES, POLICY_STATUSES, type InsuranceType, type Policy } from "@/lib/types";
import { daysUntil, downloadCSV, formatDate, formatINR } from "@/lib/utils";

type TypeFilter = "All" | InsuranceType;

export default function PoliciesPage() {
  const { policies, customers } = useStore();
  const customerById = useMemo(() => new Map(customers.map((c) => [c.id, c])), [customers]);
  const [type, setType] = useState<TypeFilter>("All");
  const [status, setStatus] = useState("Active");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Policy | "new" | null>(null);

  const byStatus = (p: Policy) => !status || effectiveStatus(p) === status;
  const filtered = policies
    .filter((p) => type === "All" || p.type === type)
    .filter(byStatus)
    .filter((p) => {
      if (!q) return true;
      const c = customerById.get(p.customerId);
      return `${p.policyNumber} ${p.insurer} ${p.product} ${p.vehicleNo ?? ""} ${c?.name ?? ""} ${c?.phone ?? ""}`.toLowerCase().includes(q.toLowerCase());
    })
    .sort((a, b) => a.endDate.localeCompare(b.endDate));
  const pg = usePagination(filtered, `${type}|${status}|${q}`);

  const exportCSV = () =>
    downloadCSV("policies.csv", [
      ["Policy No", "Customer", "Mobile", "Type", "Insurer", "Product", "Sum Insured", "Premium", "Mode", "Start", "Due/Expiry", "Status"],
      ...filtered.map((p) => {
        const c = customerById.get(p.customerId);
        return [p.policyNumber, c?.name ?? "", c?.phone ?? "", p.type, p.insurer, p.product, p.sumInsured, p.premium, p.paymentMode, p.startDate, p.endDate, effectiveStatus(p)];
      }),
    ]);

  return (
    <div>
      <PageHeader
        title="Policies"
        subtitle="All policies across insurers"
        icon={<FileText />}
        actions={
          <>
            <Button variant="secondary" onClick={exportCSV}>
              <Download /> Export
            </Button>
            <Button onClick={() => setEditing("new")}>
              <Plus /> Add Policy
            </Button>
          </>
        }
      />

      <div className="mb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Select
            value={type}
            onChange={(e) => setType(e.target.value as TypeFilter)}
            aria-label="Insurance type"
            options={(["All", ...INSURANCE_TYPES] as TypeFilter[]).map((t) => ({
              value: t,
              label: `${t === "All" ? "All types" : t} (${policies.filter((p) => (t === "All" || p.type === t) && byStatus(p)).length})`,
            }))}
            className="h-9 py-1.5 sm:w-48"
          />
          <Select value={status} onChange={(e) => setStatus(e.target.value)} placeholder="All statuses" options={POLICY_STATUSES} className="h-9 py-1.5 sm:w-48" aria-label="Status" />
          <div className="flex items-center gap-3 sm:ml-auto">
            <SearchInput value={q} onChange={setQ} placeholder="Search policy no., customer, insurer, vehicle" className="sm:w-80" />
            <RowsPerPage size={pg.size} setSize={pg.setSize} />
          </div>
        </div>
      </div>

      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState icon={<FileText />} title="No policies found" />
        ) : (
          <Table>
            <THead>
              <Th>Policy</Th>
              <Th>Customer</Th>
              <Th>Type</Th>
              <Th className="text-right">Premium</Th>
              <Th className="text-right">Cover</Th>
              <Th>Renewal / due</Th>
              <Th>Status</Th>
            </THead>
            <tbody className="divide-y divide-slate-100">
              {pg.pageItems.map((p) => {
                const c = customerById.get(p.customerId);
                const st = effectiveStatus(p);
                const days = daysUntil(p.endDate);
                const u = urgency(days);
                return (
                  <Tr key={p.id} onClick={() => setEditing(p)}>
                    <Td>
                      <Cell title={p.insurer} sub={`${p.product} · ${p.policyNumber}`} />
                    </Td>
                    <Td>
                      <Cell title={c?.name} sub={p.vehicleNo} href={`/customers/${p.customerId}`} />
                    </Td>
                    <Td>
                      <Badge tone={TYPE_TONE[p.type]}>{p.type}</Badge>
                    </Td>
                    <Td className="text-right">
                      <p className="font-medium text-slate-900">{formatINR(p.premium)}</p>
                      <p className="text-xs text-slate-500">{p.paymentMode}</p>
                    </Td>
                    <Td className="text-right text-slate-600">{formatINR(p.sumInsured)}</Td>
                    <Td className="whitespace-nowrap">
                      <p className="text-slate-700">{formatDate(p.endDate)}</p>
                      {st === "Active" && days <= 60 && (
                        <Badge tone={u.tone} solid={u.solid} className="mt-1">
                          {u.label}
                        </Badge>
                      )}
                    </Td>
                    <Td>
                      <Badge tone={POLICY_STATUS_TONE[st]} dot>
                        {st}
                      </Badge>
                    </Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>
        )}
        <Pagination {...pg} noun="policies" />
      </Card>

      {editing && <PolicyFormModal key={editing === "new" ? "new" : editing.id} open policy={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
