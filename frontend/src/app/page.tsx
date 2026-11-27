"use client";

import { AlertTriangle, BarChart3, CalendarClock, Cake, CheckSquare, IndianRupee, LayoutDashboard, PieChart, Plus, UserPlus } from "lucide-react";
import { useMemo, useState } from "react";
import { ColumnChart, type ColumnDatum } from "@/components/charts";
import { ContactActions } from "@/components/ContactActions";
import { LeadFormModal, PolicyFormModal } from "@/components/forms";
import {
  Avatar,
  Badge,
  BarRow,
  Button,
  ButtonLink,
  Card,
  CardHeader,
  Cell,
  Checkbox,
  Dot,
  EmptyState,
  MoreLink,
  PageHeader,
  StatCard,
  THead,
  Table,
  Td,
  Th,
  Tr,
} from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { birthdayMessage, effectiveStatus, isRenewalDue, reminderMessage } from "@/lib/insurance";
import { useStore } from "@/lib/store";
import { STAGE_TONE, TONE_DOT, TYPE_TONE, urgency, type Tone } from "@/lib/theme";
import { INSURANCE_TYPES, LEAD_STAGES } from "@/lib/types";
import { addDays, age, annualPremium, daysToBirthday, daysUntil, formatDate, formatINR, formatINRShort, parseISO, todayISO, whatsappLink } from "@/lib/utils";

export default function Dashboard() {
  const { policies, customers, leads, tasks, updateTask, updatePolicy } = useStore();
  const { user } = useAuth();
  const [modal, setModal] = useState<"lead" | "policy" | null>(null);
  const today = todayISO();
  const customerById = useMemo(() => new Map(customers.map((c) => [c.id, c])), [customers]);

  const due = policies.filter((p) => isRenewalDue(p) && p.renewalStatus !== "Lost").sort((a, b) => a.endDate.localeCompare(b.endDate));
  const due30 = due.filter((p) => daysUntil(p.endDate) >= 0 && daysUntil(p.endDate) <= 30);
  const overdue = due.filter((p) => daysUntil(p.endDate) < 0);
  const premiumDue30 = due30.reduce((s, p) => s + p.premium, 0);

  const todaysTasks = tasks.filter((t) => !t.done && t.due <= today).sort((a, b) => a.due.localeCompare(b.due));
  const openLeads = leads.filter((l) => l.stage !== "Policy Issued" && l.stage !== "Lost");
  const followUpsToday = openLeads.filter((l) => l.nextFollowUp && l.nextFollowUp <= today);

  const birthdays = customers
    .flatMap((c) => [
      ...(c.dob ? [{ key: c.id, name: c.name, dob: c.dob, phone: c.phone, of: "" }] : []),
      ...c.family.map((m) => ({ key: m.id, name: m.name, dob: m.dob, phone: c.phone, of: `${m.relation} of ${c.name}` })),
    ])
    .map((b) => ({ ...b, inDays: daysToBirthday(b.dob) }))
    .filter((b) => b.inDays <= 7)
    .sort((a, b) => a.inDays - b.inDays);

  const now = new Date();
  const hour = now.getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const firstName = user?.name.split(" ")[0];

  // Chart 1: renewal premium due per week (overdue + next 9 weeks)
  const weekly: ColumnDatum[] = [
    {
      key: "overdue",
      label: "Overdue",
      value: overdue.reduce((s, p) => s + p.premium, 0),
      detail: `${overdue.length} ${overdue.length === 1 ? "policy" : "policies"} in grace period`,
      tone: "danger",
    },
    ...Array.from({ length: 9 }, (_, w) => {
      const ps = due.filter((p) => {
        const d = daysUntil(p.endDate);
        return d >= w * 7 && d < (w + 1) * 7;
      });
      const start = parseISO(addDays(today, w * 7));
      return {
        key: `w${w}`,
        label: w === 0 ? "This wk" : start.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        value: ps.reduce((s, p) => s + p.premium, 0),
        detail: `${ps.length} ${ps.length === 1 ? "policy" : "policies"} · week of ${start.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`,
      };
    }),
  ];
  const weeklyTotal = weekly.reduce((s, d) => s + d.value, 0);

  // Chart 2: yearly premium by insurance type (active policies)
  const activePolicies = policies.filter((p) => effectiveStatus(p) === "Active");
  const mixTotal = activePolicies.reduce((s, p) => s + annualPremium(p.premium, p.paymentMode), 0);
  const mix = INSURANCE_TYPES.map((t) => {
    const ps = activePolicies.filter((p) => p.type === t);
    return { type: t, count: ps.length, premium: ps.reduce((s, p) => s + annualPremium(p.premium, p.paymentMode), 0) };
  }).sort((a, b) => b.premium - a.premium);
  const mixMax = Math.max(1, ...mix.map((m) => m.premium));

  const snapshot: { label: string; value: number; tone: Tone }[] = [
    { label: "Customers", value: customers.length, tone: "info" },
    { label: "Active policies", value: policies.filter((p) => p.status === "Active" && daysUntil(p.endDate) >= -30).length, tone: "success" },
    { label: "Open leads", value: openLeads.length, tone: "warning" },
    { label: "Lost renewals", value: policies.filter((p) => p.renewalStatus === "Lost").length, tone: "danger" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greet}${firstName ? `, ${firstName}` : ""}`}
        subtitle={`${now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} · Here is your work for today`}
        icon={<LayoutDashboard />}
        actions={
          <>
            <Button variant="secondary" onClick={() => setModal("lead")}>
              <UserPlus /> Add Lead
            </Button>
            <Button onClick={() => setModal("policy")}>
              <Plus /> Add Policy
            </Button>
          </>
        }
      />

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard href="/renewals" label="Renewals in 30 days" value={due30.length} hint={`${due30.filter((p) => daysUntil(p.endDate) <= 7).length} in this week`} icon={<CalendarClock />} tone="brand" />
        <StatCard href="/renewals" label="Overdue (grace period)" value={overdue.length} hint="Expired, can still be renewed" icon={<AlertTriangle />} tone="danger" />
        <StatCard href="/renewals" label="Premium due (30 days)" value={formatINRShort(premiumDue30)} hint="Business at stake" icon={<IndianRupee />} tone="success" />
        <StatCard href="/tasks" label="Tasks & follow-ups today" value={todaysTasks.length + followUpsToday.length} hint={`${todaysTasks.length} tasks, ${followUpsToday.length} lead follow-ups`} icon={<CheckSquare />} tone="warning" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Renewal premium due"
            subtitle={`${formatINR(weeklyTotal)} over the next 9 weeks, plus overdue`}
            icon={<BarChart3 />}
            action={<MoreLink href="/renewals">Renewals</MoreLink>}
          />
          <div className="px-5 pb-4 pt-6">
            <ColumnChart data={weekly} format={formatINRShort} label="Renewal premium due per week" />
          </div>
        </Card>

        <Card>
          <CardHeader title="Business mix" subtitle={`${formatINRShort(mixTotal)} yearly premium, active policies`} icon={<PieChart />} />
          <div className="space-y-4 p-5">
            {mix.map((m) => (
              <BarRow
                key={m.type}
                label={
                  <span className="flex items-center gap-2">
                    <Badge tone={TYPE_TONE[m.type]}>{m.type}</Badge>
                    <span className="text-xs text-slate-400">{m.count} policies</span>
                  </span>
                }
                value={
                  <span>
                    {formatINRShort(m.premium)} <span className="text-xs font-normal text-slate-400">{mixTotal ? Math.round((m.premium / mixTotal) * 100) : 0}%</span>
                  </span>
                }
                pct={(m.premium / mixMax) * 100}
              />
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Upcoming renewals */}
        <Card className="overflow-hidden xl:col-span-2">
          <CardHeader title="Upcoming renewals" subtitle={`${due.length} due in the next 60 days`} icon={<CalendarClock />} action={<MoreLink href="/renewals" />} />
          {due.length === 0 ? (
            <EmptyState title="No renewals due" text="All policies are safe for the next 60 days." />
          ) : (
            <Table>
              <THead>
                <Th>Customer &amp; policy</Th>
                <Th className="text-right">Premium</Th>
                <Th>Due</Th>
                <Th className="text-right">Remind</Th>
              </THead>
              <tbody className="divide-y divide-slate-100">
                {due.slice(0, 6).map((p) => {
                  const c = customerById.get(p.customerId);
                  const u = urgency(daysUntil(p.endDate));
                  return (
                    <Tr key={p.id}>
                      <Td>
                        <div className="flex items-center gap-3">
                          <Avatar name={c?.name ?? "?"} size="sm" />
                          <Cell
                            title={c?.name}
                            sub={
                              <span className="flex items-center gap-1.5">
                                <Badge tone={TYPE_TONE[p.type]}>{p.type}</Badge>
                                {p.insurer}
                              </span>
                            }
                            href={`/customers/${p.customerId}`}
                          />
                        </div>
                      </Td>
                      <Td className="text-right font-medium text-slate-900">{formatINR(p.premium)}</Td>
                      <Td className="whitespace-nowrap">
                        <span className="flex items-center gap-2">
                          <span className="text-slate-600">{formatDate(p.endDate)}</span>
                          <Badge tone={u.tone} solid={u.solid}>
                            {u.label}
                          </Badge>
                        </span>
                      </Td>
                      <Td>
                        <div className="flex justify-end">
                          <ContactActions
                            phone={c?.phone ?? ""}
                            message={reminderMessage(c, p)}
                            showCall={false}
                            onWhatsApp={() => p.renewalStatus === "Pending" && updatePolicy(p.id, { renewalStatus: "Reminded" })}
                          />
                        </div>
                      </Td>
                    </Tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </Card>

        {/* Today's to-do */}
        <Card>
          <CardHeader title="Today's to-do" subtitle={`${todaysTasks.length + followUpsToday.length} items`} icon={<CheckSquare />} action={<MoreLink href="/tasks">All</MoreLink>} />
          {todaysTasks.length === 0 && followUpsToday.length === 0 ? (
            <EmptyState title="Nothing pending today 🎉" />
          ) : (
            <div className="divide-y divide-slate-100">
              {todaysTasks.length > 0 && (
                <section className="px-5 py-3">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Tasks</p>
                  <ul className="space-y-3">
                    {todaysTasks.map((t) => (
                      <li key={t.id}>
                        <Checkbox
                          checked={false}
                          onChange={() => updateTask(t.id, { done: true })}
                          label={
                            <>
                              <span className="block text-slate-800">{t.title}</span>
                              <span className="mt-1 flex items-center gap-2">
                                <Badge>{t.kind}</Badge>
                                {t.due < today && <Badge tone="danger">Overdue</Badge>}
                              </span>
                            </>
                          }
                        />
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {followUpsToday.length > 0 && (
                <section className="px-5 py-3">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Lead follow-ups</p>
                  <ul className="space-y-3">
                    {followUpsToday.map((l) => (
                      <li key={l.id} className="flex items-center gap-3">
                        <Avatar name={l.name} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-slate-800">{l.name}</p>
                          <p className="text-xs text-slate-500">
                            {l.type} · {l.stage}
                          </p>
                        </div>
                        <ContactActions phone={l.phone} message={`Namaste ${l.name.split(" ")[0]} ji,`} />
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Business snapshot */}
        <Card>
          <CardHeader title="Business snapshot" icon={<IndianRupee />} />
          <dl className="grid grid-cols-2 gap-px bg-slate-100">
            {snapshot.map((s) => (
              <div key={s.label} className="bg-white px-5 py-4">
                <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Dot tone={s.tone} />
                  {s.label}
                </dt>
                <dd className="mt-1.5 font-display text-2xl font-bold text-slate-900">{s.value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        {/* Leads pipeline */}
        <Card>
          <CardHeader title="Leads pipeline" subtitle={`${leads.length} leads in total`} icon={<UserPlus />} action={<MoreLink href="/leads">Open</MoreLink>} />
          <div className="p-5">
            <div className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-slate-100">
              {LEAD_STAGES.map((s) => {
                const n = leads.filter((l) => l.stage === s).length;
                return n ? <div key={s} className={TONE_DOT[STAGE_TONE[s]]} style={{ width: `${(n / leads.length) * 100}%` }} title={`${s}: ${n}`} /> : null;
              })}
            </div>
            <ul className="mt-4 space-y-2">
              {LEAD_STAGES.map((s) => (
                <li key={s} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2.5 text-slate-600">
                    <Dot tone={STAGE_TONE[s]} />
                    {s}
                  </span>
                  <span className="font-medium text-slate-900 tabular">{leads.filter((l) => l.stage === s).length}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        {/* Birthdays */}
        <Card>
          <CardHeader title="Birthdays this week" subtitle="Wishing keeps relationships strong" icon={<Cake />} />
          {birthdays.length === 0 ? (
            <EmptyState title="No birthdays this week" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {birthdays.map((b) => (
                <li key={b.key} className="flex items-center gap-3 px-5 py-3">
                  <Avatar name={b.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-sm font-medium text-slate-800">
                      <span className="truncate">{b.name}</span>
                      {b.inDays === 0 && <Badge tone="brand">Today</Badge>}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {b.inDays === 0 ? "Turns" : `In ${b.inDays} days, turns`} {(age(b.dob) ?? 0) + (b.inDays === 0 ? 0 : 1)}
                      {b.of && ` · ${b.of}`}
                    </p>
                  </div>
                  <ButtonLink href={whatsappLink(b.phone, birthdayMessage(b.name))} variant="soft" size="sm">
                    Wish
                  </ButtonLink>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {modal === "lead" && <LeadFormModal open onClose={() => setModal(null)} />}
      {modal === "policy" && <PolicyFormModal open onClose={() => setModal(null)} />}
    </div>
  );
}
