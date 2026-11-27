/**
 * Notifications are worked out from the data (renewals, tasks, leads, birthdays).
 * Later the backend will create and store them; the shape stays the same.
 */
import { Cake, CalendarClock, CheckSquare, UserPlus } from "lucide-react";
import { effectiveStatus, GRACE_DAYS, isRenewalDue } from "./insurance";
import type { Tone } from "./theme";
import type { Customer, Lead, Policy, Task } from "./types";
import { daysToBirthday, daysUntil, formatDate, formatINR, todayISO, addDays } from "./utils";

export type NotificationKind = "renewal" | "task" | "lead" | "birthday";

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  tone: Tone;
  title: string;
  body: string;
  /** The date the notification is about (due date, birthday...) */
  date: string;
  href: string;
  /** Lower = more important */
  priority: number;
}

export const KIND_LABEL: Record<NotificationKind, string> = {
  renewal: "Renewals",
  task: "Tasks",
  lead: "Leads",
  birthday: "Birthdays",
};

export const KIND_ICON: Record<NotificationKind, typeof Cake> = {
  renewal: CalendarClock,
  task: CheckSquare,
  lead: UserPlus,
  birthday: Cake,
};

export function buildNotifications(d: { policies: Policy[]; customers: Customer[]; tasks: Task[]; leads: Lead[] }): AppNotification[] {
  const today = todayISO();
  const byId = new Map(d.customers.map((c) => [c.id, c]));
  const out: AppNotification[] = [];

  // Renewals: overdue (in grace) and due within 7 days
  for (const p of d.policies) {
    const c = byId.get(p.customerId);
    const days = daysUntil(p.endDate);
    const what = `${p.insurer} ${p.product} · ${formatINR(p.premium)}`;
    if (isRenewalDue(p) && p.renewalStatus !== "Lost") {
      if (days < 0) {
        out.push({
          id: `renewal-overdue-${p.id}-${p.endDate}`,
          kind: "renewal",
          tone: "danger",
          title: `Renewal overdue: ${c?.name ?? "Customer"}`,
          body: `${what} expired on ${formatDate(p.endDate)}. Grace period ends ${formatDate(addDays(p.endDate, GRACE_DAYS))}.`,
          date: p.endDate,
          href: "/renewals",
          priority: 0,
        });
      } else if (days <= 7) {
        out.push({
          id: `renewal-due-${p.id}-${p.endDate}`,
          kind: "renewal",
          tone: "warning",
          title: `Renewal ${days === 0 ? "due today" : `due in ${days} ${days === 1 ? "day" : "days"}`}: ${c?.name ?? "Customer"}`,
          body: `${what} renews on ${formatDate(p.endDate)}.`,
          date: p.endDate,
          href: "/renewals",
          priority: 1,
        });
      }
    } else if (effectiveStatus(p) === "Lapsed" && days >= -GRACE_DAYS - 30) {
      out.push({
        id: `policy-lapsed-${p.id}-${p.endDate}`,
        kind: "renewal",
        tone: "danger",
        title: `Policy lapsed: ${c?.name ?? "Customer"}`,
        body: `${what} expired on ${formatDate(p.endDate)} and the grace period is over.`,
        date: addDays(p.endDate, GRACE_DAYS),
        href: `/customers/${p.customerId}`,
        priority: 2,
      });
    }
  }

  // Tasks due today or overdue
  for (const t of d.tasks) {
    if (t.done || t.due > today) continue;
    const late = t.due < today;
    out.push({
      id: `task-${t.id}-${t.due}`,
      kind: "task",
      tone: late ? "danger" : "info",
      title: late ? `Task overdue: ${t.title}` : `Task due today: ${t.title}`,
      body: `${t.kind}${t.relatedTo ? ` · ${t.relatedTo}` : ""} · due ${formatDate(t.due)}`,
      date: t.due,
      href: "/tasks",
      priority: late ? 1 : 3,
    });
  }

  // Lead follow-ups due today or missed
  for (const l of d.leads) {
    if (!l.nextFollowUp || l.stage === "Policy Issued" || l.stage === "Lost" || l.nextFollowUp > today) continue;
    const late = l.nextFollowUp < today;
    out.push({
      id: `lead-${l.id}-${l.nextFollowUp}`,
      kind: "lead",
      tone: late ? "warning" : "brand",
      title: late ? `Missed follow-up: ${l.name}` : `Follow up today: ${l.name}`,
      body: `${l.type} lead · ${l.stage} · ${l.phone}`,
      date: l.nextFollowUp,
      href: "/leads",
      priority: late ? 2 : 3,
    });
  }

  // Birthdays in the next 3 days (customers + family)
  for (const c of d.customers) {
    const people = [...(c.dob ? [{ key: c.id, name: c.name, dob: c.dob, of: "" }] : []), ...c.family.map((m) => ({ key: m.id, name: m.name, dob: m.dob, of: ` (${m.relation} of ${c.name})` }))];
    for (const b of people) {
      const inDays = daysToBirthday(b.dob);
      if (inDays > 3) continue;
      const date = addDays(today, inDays);
      out.push({
        id: `birthday-${b.key}-${date}`,
        kind: "birthday",
        tone: "success",
        title: inDays === 0 ? `Birthday today: ${b.name}` : `Birthday in ${inDays} ${inDays === 1 ? "day" : "days"}: ${b.name}`,
        body: `Send a wish to keep the relationship warm${b.of}.`,
        date,
        href: `/customers/${c.id}`,
        priority: 4,
      });
    }
  }

  return out.sort((a, b) => a.priority - b.priority || a.date.localeCompare(b.date));
}

/** "Today", "Tomorrow", "3 days ago", "In 5 days" */
export function relativeDay(iso: string) {
  const d = daysUntil(iso);
  if (d === 0) return "Today";
  if (d === 1) return "Tomorrow";
  if (d === -1) return "Yesterday";
  return d > 0 ? `In ${d} days` : `${-d} days ago`;
}
