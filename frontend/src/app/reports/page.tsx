"use client";

import { BarChart3, Building2, Download, FileWarning, IndianRupee, Percent, RotateCcw, ShieldCheck, Target } from "lucide-react";
import { useMemo } from "react";
import { Badge, BarRow, Button, Card, CardHeader, Cell, EmptyState, PageHeader, StatCard } from "@/components/ui";
import { effectiveStatus } from "@/lib/insurance";
import { useStore } from "@/lib/store";
import { TYPE_TONE } from "@/lib/theme";
import { INSURANCE_TYPES } from "@/lib/types";
import { annualPremium, downloadCSV, formatDate, formatINR, formatINRShort } from "@/lib/utils";

export default function ReportsPage() {
  const { policies, customers, leads, resetDemo } = useStore();
  const customerById = useMemo(() => new Map(customers.map((c) => [c.id, c])), [customers]);

  const active = policies.filter((p) => effectiveStatus(p) === "Active");
  const lapsed = policies.filter((p) => effectiveStatus(p) === "Lapsed");
  const yearly = (ps: typeof policies) => ps.reduce((s, p) => s + annualPremium(p.premium, p.paymentMode), 0);
  const totalAnnual = yearly(active);

  const renewed = policies.reduce((s, p) => s + p.renewedCount, 0);
  const lost = policies.filter((p) => p.renewalStatus === "Lost").length + lapsed.length;
  const retention = renewed + lost ? Math.round((renewed / (renewed + lost)) * 100) : 0;

  const closedLeads = leads.filter((l) => l.stage === "Policy Issued" || l.stage === "Lost");
  const conversion = closedLeads.length ? Math.round((leads.filter((l) => l.stage === "Policy Issued").length / closedLeads.length) * 100) : 0;

  const byInsurer = Object.entries(
    active.reduce<Record<string, typeof policies>>((acc, p) => {
      (acc[p.insurer] ??= []).push(p);
      return acc;
    }, {})
  )
    .map(([name, ps]) => ({ name, count: ps.length, premium: yearly(ps) }))
    .sort((a, b) => b.premium - a.premium);
  const maxInsurer = byInsurer[0]?.premium || 1;

  const byType = INSURANCE_TYPES.map((t) => {
    const ps = active.filter((p) => p.type === t);
    return { type: t, count: ps.length, premium: yearly(ps) };
  });
  const maxType = Math.max(1, ...byType.map((t) => t.premium));

  const lostReasons = Object.entries(
    policies
      .filter((p) => p.renewalStatus === "Lost")
      .reduce<Record<string, number>>((acc, p) => {
        const r = p.lostReason ?? "Not given";
        acc[r] = (acc[r] ?? 0) + 1;
        return acc;
      }, {})
  ).sort((a, b) => b[1] - a[1]);

  const exportBusiness = () =>
    downloadCSV("business-report.csv", [
      ["Insurer", "Active policies", "Yearly premium"],
      ...byInsurer.map((i) => [i.name, i.count, Math.round(i.premium)]),
      [],
      ["Type", "Active policies", "Yearly premium"],
      ...byType.map((t) => [t.type, t.count, Math.round(t.premium)]),
    ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        subtitle="How your business is doing"
        icon={<BarChart3 />}
        actions={
          <Button variant="secondary" onClick={exportBusiness}>
            <Download /> Export (CSV)
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active policies" value={active.length} icon={<ShieldCheck />} tone="brand" />
        <StatCard label="Yearly premium book" value={formatINRShort(totalAnnual)} icon={<IndianRupee />} tone="success" />
        <StatCard label="Renewal retention" value={`${retention}%`} hint={`${renewed} renewed, ${lost} lost/lapsed`} icon={<Percent />} tone="info" />
        <StatCard label="Lead conversion" value={`${conversion}%`} hint={`of ${closedLeads.length} closed leads`} icon={<Target />} tone="warning" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Insurer-wise business" subtitle="Yearly premium of active policies" icon={<Building2 />} />
          <div className="space-y-4 p-5">
            {byInsurer.map((i) => (
              <BarRow
                key={i.name}
                label={
                  <>
                    {i.name} <span className="text-slate-400">({i.count})</span>
                  </>
                }
                value={formatINR(i.premium)}
                pct={(i.premium / maxInsurer) * 100}
              />
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Product-type wise business" subtitle="Yearly premium of active policies" icon={<BarChart3 />} />
          <div className="space-y-4 p-5">
            {byType.map((t) => (
              <BarRow
                key={t.type}
                tone={TYPE_TONE[t.type]}
                label={
                  <span className="flex items-center gap-2">
                    <Badge tone={TYPE_TONE[t.type]}>{t.type}</Badge>
                    <span className="text-slate-400">{t.count} policies</span>
                  </span>
                }
                value={formatINR(t.premium)}
                pct={(t.premium / maxType) * 100}
              />
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Lapsed policies" subtitle={`${lapsed.length} expired beyond grace period`} icon={<FileWarning />} />
          {lapsed.length === 0 ? (
            <EmptyState title="No lapsed policies 👍" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {lapsed.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                  <Cell title={customerById.get(p.customerId)?.name} sub={`${p.insurer} ${p.product} · expired ${formatDate(p.endDate)}`} href={`/customers/${p.customerId}`} />
                  <Badge tone="danger">{formatINR(p.premium)}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Why renewals were lost" icon={<FileWarning />} />
          {lostReasons.length === 0 ? (
            <EmptyState title="No lost renewals yet" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {lostReasons.map(([r, n]) => (
                <li key={r} className="flex justify-between px-5 py-3 text-sm">
                  <span className="text-slate-700">{r}</span>
                  <span className="font-medium text-slate-900">{n}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="flex justify-end">
        <Button variant="ghost" size="sm" onClick={() => confirm("Reset all demo data? Your changes in this browser will be lost.") && resetDemo()}>
          <RotateCcw /> Reset demo data
        </Button>
      </div>
    </div>
  );
}
