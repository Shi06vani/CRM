"use client";

import { Plus, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CustomerFormModal } from "@/components/forms";
import { Avatar, Badge, Button, Card, Cell, EmptyState, Pagination, PageHeader, SearchInput, THead, Table, Td, Th, Tr, RowsPerPage, usePagination } from "@/components/ui";
import { effectiveStatus } from "@/lib/insurance";
import { useStore } from "@/lib/store";
import { TYPE_TONE, urgency } from "@/lib/theme";
import { annualPremium, daysUntil, formatDate, formatINR } from "@/lib/utils";

export default function CustomersPage() {
  const { customers, policies } = useStore();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);

  const rows = customers
    .map((c) => {
      const active = policies.filter((p) => p.customerId === c.id && effectiveStatus(p) === "Active");
      return {
        c,
        active,
        total: active.reduce((s, p) => s + annualPremium(p.premium, p.paymentMode), 0),
        types: Array.from(new Set(active.map((p) => p.type))),
        next: active.map((p) => p.endDate).sort()[0],
      };
    })
    .filter(({ c }) => !q || `${c.name} ${c.phone} ${c.city ?? ""}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.c.name.localeCompare(b.c.name));
  const pg = usePagination(rows, q);

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle={`${customers.length} policyholders`}
        icon={<Users />}
        actions={
          <Button onClick={() => setAdding(true)}>
            <Plus /> Add Customer
          </Button>
        }
      />

      <div className="mb-4 flex items-center justify-end gap-3">
        <div className="flex w-full items-center gap-3 sm:w-auto">
          <SearchInput value={q} onChange={setQ} placeholder="Search name, mobile or city" className="sm:w-80" />
          <RowsPerPage size={pg.size} setSize={pg.setSize} />
        </div>
      </div>

      <Card className="overflow-hidden">
        {rows.length === 0 ? (
          <EmptyState icon={<Users />} title="No customers found" />
        ) : (
          <Table>
            <THead>
              <Th>Customer</Th>
              <Th>Mobile</Th>
              <Th>Active policies</Th>
              <Th className="text-right">Yearly premium</Th>
              <Th>Family</Th>
              <Th>Next renewal</Th>
            </THead>
            <tbody className="divide-y divide-slate-100">
              {pg.pageItems.map(({ c, active, total, types, next }) => {
                const u = next ? urgency(daysUntil(next)) : undefined;
                return (
                  <Tr key={c.id} onClick={() => router.push(`/customers/${c.id}`)}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <Avatar name={c.name} />
                        <Cell title={c.name} sub={c.city ?? "-"} href={`/customers/${c.id}`} />
                      </div>
                    </Td>
                    <Td className="whitespace-nowrap text-slate-600 tabular">{c.phone}</Td>
                    <Td>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="mr-1 font-medium text-slate-900">{active.length}</span>
                        {types.map((t) => (
                          <Badge key={t} tone={TYPE_TONE[t]}>
                            {t}
                          </Badge>
                        ))}
                      </div>
                    </Td>
                    <Td className="text-right font-medium text-slate-900">{formatINR(total)}</Td>
                    <Td className="text-slate-600">{c.family.length ? `${c.family.length + 1} members` : "-"}</Td>
                    <Td className="whitespace-nowrap">
                      {next && u ? (
                        <span className="flex items-center gap-2">
                          <span className="text-slate-600">{formatDate(next)}</span>
                          {daysUntil(next) <= 30 && (
                            <Badge tone={u.tone} solid={u.solid}>
                              {u.label}
                            </Badge>
                          )}
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>
        )}
        <Pagination {...pg} noun="customers" />
      </Card>

      {adding && <CustomerFormModal open onClose={() => setAdding(false)} onCreated={(id) => router.push(`/customers/${id}`)} />}
    </div>
  );
}
