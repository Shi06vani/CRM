"use client";

import { CalendarClock, CalendarRange, CheckCircle2, X, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { ContactActions } from "@/components/ContactActions";
import { LostModal, RenewModal } from "@/components/RenewalModals";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Cell,
  EmptyState,
  GroupLabel,
  GroupRow,
  Input,
  PageHeader,
  Pagination,
  SearchInput,
  StatusSelect,
  SummaryTile,
  THead,
  Table,
  Td,
  Th,
  Tr,
  RowsPerPage, usePagination,
} from "@/components/ui";
import { isRenewalDue, reminderMessage } from "@/lib/insurance";
import { useStore } from "@/lib/store";
import { RENEWAL_TONE, TYPE_TONE, urgency, type Tone } from "@/lib/theme";
import { RENEWAL_STATUSES, type Customer, type Policy } from "@/lib/types";
import { cn, daysUntil, formatDate, formatINR, formatINRShort } from "@/lib/utils";

type Bucket = "all" | "overdue" | "week" | "15" | "30" | "60" | "lost";

const GROUPS: { value: Exclude<Bucket, "all" | "lost">; label: string; test: (d: number) => boolean; tone: Tone }[] = [
  { value: "overdue", label: "Overdue", test: (d) => d < 0, tone: "danger" },
  { value: "week", label: "This week", test: (d) => d >= 0 && d <= 7, tone: "danger" },
  { value: "15", label: "8–15 days", test: (d) => d >= 8 && d <= 15, tone: "warning" },
  { value: "30", label: "16–30 days", test: (d) => d >= 16 && d <= 30, tone: "warning" },
  { value: "60", label: "31–60 days", test: (d) => d >= 31 && d <= 60, tone: "neutral" },
];

const sum = (ps: Policy[]) => ps.reduce((s, p) => s + p.premium, 0);
const plural = (n: number) => `${n} ${n === 1 ? "policy" : "policies"}`;

export default function RenewalsPage() {
  const { policies, customers, updatePolicy } = useStore();
  const customerById = useMemo(() => new Map(customers.map((c) => [c.id, c])), [customers]);
  const [bucket, setBucket] = useState<Bucket>("all");
  const [q, setQ] = useState("");
  const [renewing, setRenewing] = useState<Policy | null>(null);
  const [losing, setLosing] = useState<Policy | null>(null);
  // Date-wise filter on the renewal / due date
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const dateInvalid = !!from && !!to && to < from;
  const inRange = (p: Policy) => dateInvalid || ((!from || p.endDate >= from) && (!to || p.endDate <= to));

  const due = policies
    .filter(isRenewalDue)
    .filter(inRange)
    .sort((a, b) => a.endDate.localeCompare(b.endDate));
  const working = due.filter((p) => p.renewalStatus !== "Lost");
  const lost = due.filter((p) => p.renewalStatus === "Lost");

  const matches = (p: Policy) => {
    if (!q) return true;
    const c = customerById.get(p.customerId);
    return `${c?.name ?? ""} ${c?.phone ?? ""} ${p.policyNumber} ${p.insurer} ${p.vehicleNo ?? ""}`.toLowerCase().includes(q.toLowerCase());
  };

  const sections =
    bucket === "lost"
      ? [{ key: "lost", label: "Lost renewals", tone: "neutral" as Tone, items: lost.filter(matches) }]
      : GROUPS.filter((g) => bucket === "all" || g.value === bucket).map((g) => ({
          key: g.value,
          label: g.label,
          tone: g.tone,
          items: working.filter((p) => g.test(daysUntil(p.endDate))).filter(matches),
        }));
  const shown = sections.filter((s) => s.items.length);

  // Paginate across groups, then regroup the rows of the current page
  const flat = shown.flatMap((s) => s.items.map((p) => ({ p, key: s.key })));
  const pg = usePagination(flat, `${bucket}|${q}|${from}|${to}`);
  const pageSections = shown
    .map((s) => ({ ...s, pageItems: pg.pageItems.filter((x) => x.key === s.key).map((x) => x.p) }))
    .filter((s) => s.pageItems.length);

  const tiles = [
    { value: "all" as Bucket, label: "All due", items: working, tone: "brand" as Tone },
    ...GROUPS.map((g) => ({ value: g.value as Bucket, label: g.label, items: working.filter((p) => g.test(daysUntil(p.endDate))), tone: g.tone })),
  ];

  const status = (p: Policy) => (
    <StatusSelect
      label="Renewal status"
      value={p.renewalStatus}
      options={RENEWAL_STATUSES}
      tone={(v) => RENEWAL_TONE[v]}
      onChange={(v) => (v === "Lost" ? setLosing(p) : updatePolicy(p.id, { renewalStatus: v, lostReason: undefined }))}
    />
  );

  const actions = (p: Policy, c?: Customer) => (
    <div className="flex items-center justify-end gap-1.5">
      <ContactActions
        phone={c?.phone ?? ""}
        message={reminderMessage(c, p)}
        onWhatsApp={() => p.renewalStatus === "Pending" && updatePolicy(p.id, { renewalStatus: "Reminded" })}
      />
      <Button size="sm" variant="success" onClick={() => setRenewing(p)}>
        <CheckCircle2 /> Renewed
      </Button>
      {p.renewalStatus !== "Lost" && (
        <Button size="icon" variant="danger-ghost" className="hidden md:inline-flex" onClick={() => setLosing(p)} title="Mark as lost" aria-label="Mark as lost">
          <XCircle />
        </Button>
      )}
    </div>
  );

  return (
    <div>
      <PageHeader title="Renewals" icon={<CalendarClock />} />

      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {tiles.map((t) => (
          <SummaryTile
            key={t.value}
            label={t.label}
            value={t.items.length}
            sub={`${formatINRShort(sum(t.items))} premium`}
            tone={t.tone}
            active={bucket === t.value}
            onClick={() => setBucket(t.value)}
          />
        ))}
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 text-sm text-slate-500">
              <CalendarRange className="h-4 w-4 text-slate-400" />
              <span className="hidden sm:inline">From</span>
              <Input
                type="date"
                value={from}
                max={to || undefined}
                onChange={(e) => setFrom(e.target.value)}
                aria-label="Due from"
                className={cn("h-9 w-[140px] py-1.5", dateInvalid && "border-red-400")}
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-500">
              <span className="whitespace-nowrap">to</span>
              <Input
                type="date"
                value={to}
                min={from || undefined}
                onChange={(e) => setTo(e.target.value)}
                aria-label="Due to"
                className={cn("h-9 w-[140px] py-1.5", dateInvalid && "border-red-400")}
              />
            </label>
            {(from || to) && (
              <Button size="sm" variant="ghost" className="h-9" onClick={() => (setFrom(""), setTo(""))}>
                <X /> Clear
              </Button>
            )}
          </div>
          <Button variant={bucket === "lost" ? "primary" : "secondary"} size="sm" className="h-9 whitespace-nowrap" onClick={() => setBucket(bucket === "lost" ? "all" : "lost")}>
            <XCircle /> Show lost ({lost.length})
          </Button>
          {dateInvalid && <p className="w-full text-xs font-medium text-red-600">● &quot;To&quot; date must be on or after the &quot;From&quot; date</p>}
        </div>
        <div className="flex items-center gap-3 sm:ml-auto">
          <SearchInput value={q} onChange={setQ} placeholder="Search customer, mobile, policy or vehicle" className="sm:w-80" />
          <RowsPerPage size={pg.size} setSize={pg.setSize} />
        </div>
      </div>

      {shown.length === 0 ? (
        <Card>
          <EmptyState icon={<CheckCircle2 />} title="Nothing here" text={q ? "No renewals match your search." : "No renewals in this group."} />
        </Card>
      ) : (
        <>
          {/* Desktop */}
          <Card className="hidden overflow-hidden md:block">
            <Table>
              <THead>
                <Th>Customer</Th>
                <Th>Policy</Th>
                <Th className="text-right">Premium</Th>
                <Th>Due date</Th>
                <Th>Status</Th>
                <Th className="text-right">Actions</Th>
              </THead>
              {pageSections.map((s) => (
                <tbody key={s.key} className="divide-y divide-slate-100">
                  <GroupRow colSpan={6} tone={s.tone} label={s.label} meta={`${plural(s.items.length)}, ${formatINR(sum(s.items))}`} />
                  {s.pageItems.map((p) => {
                    const c = customerById.get(p.customerId);
                    const u = urgency(daysUntil(p.endDate));
                    return (
                      <Tr key={p.id}>
                        <Td>
                          <div className="flex items-center gap-3">
                            <Avatar name={c?.name ?? "?"} />
                            <Cell title={c?.name} sub={c?.phone} href={`/customers/${p.customerId}`} />
                          </div>
                        </Td>
                        <Td>
                          <Cell
                            title={
                              <span className="flex items-center gap-2">
                                {p.insurer} <Badge tone={TYPE_TONE[p.type]}>{p.type}</Badge>
                              </span>
                            }
                            sub={
                              <>
                                {p.product} · {p.policyNumber}
                                {p.vehicleNo && ` · ${p.vehicleNo}`}
                                {p.ncb !== undefined && ` · NCB ${p.ncb}%`}
                                {p.renewalStatus === "Lost" && p.lostReason && <span className="block text-red-600">Lost: {p.lostReason}</span>}
                              </>
                            }
                          />
                        </Td>
                        <Td className="text-right font-semibold text-slate-900">{formatINR(p.premium)}</Td>
                        <Td className="whitespace-nowrap">
                          <p className="text-slate-700">{formatDate(p.endDate)}</p>
                          <Badge tone={u.tone} solid={u.solid} className="mt-1">
                            {u.label}
                          </Badge>
                        </Td>
                        <Td>{status(p)}</Td>
                        <Td>{actions(p, c)}</Td>
                      </Tr>
                    );
                  })}
                </tbody>
              ))}
            </Table>
            <Pagination {...pg} noun="renewals" />
          </Card>

          {/* Mobile */}
          <div className="space-y-5 md:hidden">
            {pageSections.map((s) => (
              <div key={s.key}>
                <div className="mb-2 px-1">
                  <GroupLabel tone={s.tone} label={s.label} meta={`(${s.items.length})`} />
                </div>
                <div className="space-y-3">
                  {s.pageItems.map((p) => {
                    const c = customerById.get(p.customerId);
                    const u = urgency(daysUntil(p.endDate));
                    return (
                      <Card key={p.id} className="p-4">
                        <div className="flex items-start gap-3">
                          <Avatar name={c?.name ?? "?"} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <Cell title={c?.name} sub={`${p.insurer} · ${p.product}${p.vehicleNo ? ` · ${p.vehicleNo}` : ""}`} href={`/customers/${p.customerId}`} />
                              <span className="font-semibold text-slate-900 tabular">{formatINR(p.premium)}</span>
                            </div>
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <Badge tone={TYPE_TONE[p.type]}>{p.type}</Badge>
                              <Badge tone={u.tone} solid={u.solid}>
                                {u.label}
                              </Badge>
                              <span className="text-xs text-slate-500">{formatDate(p.endDate)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                          {status(p)}
                          {actions(p, c)}
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <Card className="md:hidden">
            <Pagination {...pg} noun="renewals" />
          </Card>
        </>
      )}

      {renewing && <RenewModal policy={renewing} onClose={() => setRenewing(null)} />}
      {losing && <LostModal policy={losing} onClose={() => setLosing(null)} />}
    </div>
  );
}
