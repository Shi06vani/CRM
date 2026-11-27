"use client";

import { AlertTriangle, CheckCircle2, CheckSquare, Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  Checkbox,
  EmptyState,
  Input,
  Pagination, PageHeader,
  SearchInput,
  Select,
  SummaryTile,
  THead,
  Table,
  Td,
  Th,
  Tr, RowsPerPage, usePagination,
} from "@/components/ui";
import { useStore } from "@/lib/store";
import type { Tone } from "@/lib/theme";
import { TASK_KINDS, type Task, type TaskKind } from "@/lib/types";
import { addDays, cn, formatDate, todayISO } from "@/lib/utils";
import { first, rules, useFormValidation } from "@/lib/validation";

type View = "today" | "overdue" | "upcoming" | "done";

const VIEWS: { value: View; label: string; tone: Tone; empty: string }[] = [
  { value: "today", label: "Today", tone: "brand", empty: "Nothing due today 🎉" },
  { value: "overdue", label: "Overdue", tone: "danger", empty: "No overdue tasks" },
  { value: "upcoming", label: "Upcoming", tone: "info", empty: "No upcoming tasks" },
  { value: "done", label: "Completed", tone: "success", empty: "No completed tasks yet" },
];

export default function TasksPage() {
  const { tasks, customers, leads, addTask, updateTask, deleteTask } = useStore();
  const today = todayISO();
  const [view, setView] = useState<View>("today");
  const [q, setQ] = useState("");
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<TaskKind>("Call");
  const [due, setDue] = useState(today);
  const [relatedTo, setRelatedTo] = useState("");
  // Last added task: we jump to its list and highlight it
  const [added, setAdded] = useState<{ id: string; view: View } | null>(null);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(null), 5000);
    return () => clearTimeout(t);
  }, [added]);

  const groups: Record<View, Task[]> = {
    today: tasks.filter((t) => !t.done && t.due === today),
    overdue: tasks.filter((t) => !t.done && t.due < today),
    upcoming: tasks.filter((t) => !t.done && t.due > today),
    done: tasks.filter((t) => t.done),
  };
  const current = VIEWS.find((v) => v.value === view)!;
  const list = groups[view]
    .filter((t) => !q || `${t.title} ${t.relatedTo ?? ""} ${t.kind}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (view === "done" ? b.due.localeCompare(a.due) : a.due.localeCompare(b.due)));
  const pg = usePagination(list, `${view}|${q}`);
  const people = Array.from(new Set([...customers.map((c) => c.name), ...leads.map((l) => l.name)])).sort();

  const { errors, check, reset } = useFormValidation(() => ({
    title: first(rules.required(title, "Task"), rules.minLength(title, 3, "Task"), title.length > 120 ? "Task can be at most 120 characters" : undefined),
    due: rules.required(due, "Due date"),
  }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!check(e.currentTarget as HTMLFormElement)) return;
    reset();
    const id = addTask({ title: title.trim(), kind, due, relatedTo: relatedTo || undefined });
    const target: View = due < today ? "overdue" : due === today ? "today" : "upcoming";
    setView(target);
    setQ("");
    setAdded({ id, view: target });
    setTitle("");
    setRelatedTo("");
    setDue(today);
  };

  const quickDates = [
    { label: "Today", value: today },
    { label: "Tomorrow", value: addDays(today, 1) },
    { label: "Next week", value: addDays(today, 7) },
  ];

  const dueCell = (t: Task) => {
    if (t.done) return <span className="text-slate-400">{formatDate(t.due)}</span>;
    if (t.due < today) return <Badge tone="danger">{formatDate(t.due)}</Badge>;
    if (t.due === today) return <Badge tone="brand">Today</Badge>;
    if (t.due === addDays(today, 1)) return <Badge tone="info">Tomorrow</Badge>;
    return <span className="text-slate-600">{formatDate(t.due)}</span>;
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Tasks & Follow-ups" subtitle="Calls, visits, documents and medicals" icon={<CheckSquare />} />

      {/* Summary + filter */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {VIEWS.map((v) => (
          <SummaryTile key={v.value} label={v.label} value={groups[v.value].length} tone={v.tone} active={view === v.value} onClick={() => setView(v.value)} />
        ))}
      </div>

      {/* Quick add */}
      <Card>
        <CardHeader title="New task" icon={<Plus />} />
        <form onSubmit={submit} noValidate className="space-y-3 p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div data-invalid={errors.title ? "true" : undefined} className={cn("md:col-span-5", errors.title && "[&_input]:border-red-400 [&_input:focus]:ring-red-100")}>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs to be done? e.g. Call Neha for health quote"
                aria-label="Task"
                aria-invalid={!!errors.title}
                maxLength={120}
              />
              {errors.title && <p className="mt-1 text-xs font-medium text-red-600">● {errors.title}</p>}
            </div>
            <Select value={kind} onChange={(e) => setKind(e.target.value as TaskKind)} options={TASK_KINDS} className="md:col-span-2" aria-label="Task type" />
            <Input type="date" value={due} onChange={(e) => setDue(e.target.value)} className="md:col-span-2" aria-label="Due date" />
            <Input list="people" value={relatedTo} onChange={(e) => setRelatedTo(e.target.value)} placeholder="Customer / lead" className="md:col-span-2" aria-label="Related to" />
            <datalist id="people">
              {people.map((p) => (
                <option key={p} value={p} />
              ))}
            </datalist>
            <Button type="submit" className="md:col-span-1">
              <Plus /> Add
            </Button>
          </div>
          {due < today && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-amber-700">
              <AlertTriangle className="h-3.5 w-3.5" />
              This date is in the past ({formatDate(due)}). The task will be added under Overdue.
            </p>
          )}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs text-slate-500">Due:</span>
            {quickDates.map((d) => (
              <Button key={d.label} size="sm" variant={due === d.value ? "soft" : "ghost"} onClick={() => setDue(d.value)}>
                {d.label}
              </Button>
            ))}
          </div>
        </form>
      </Card>

      {/* List */}
      <Card className="overflow-hidden">
        {added && (
          <div className="animate-fade-in flex items-center gap-2 border-b border-emerald-100 bg-emerald-50 px-5 py-2.5 text-sm text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            Task added under <b>{VIEWS.find((v) => v.value === added.view)?.label}</b>. It is highlighted below.
          </div>
        )}
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[15px] font-semibold text-slate-900">{current.label} tasks</h2>
            <p className="text-xs text-slate-500">
              {list.length} {list.length === 1 ? "task" : "tasks"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <SearchInput value={q} onChange={setQ} placeholder="Search tasks" className="sm:w-64" />
            <RowsPerPage size={pg.size} setSize={pg.setSize} />
          </div>
        </div>

        {list.length === 0 ? (
          <EmptyState icon={<CheckSquare />} title={q ? "No tasks match your search" : current.empty} />
        ) : (
          <Table>
            <THead>
              <Th className="w-12" />
              <Th>Task</Th>
              <Th>Type</Th>
              <Th>Related to</Th>
              <Th>Due</Th>
              <Th className="w-12" />
            </THead>
            <tbody className="divide-y divide-slate-100">
              {pg.pageItems.map((t) => (
                <Tr key={t.id} className={cn(added?.id === t.id && "bg-brand-50 hover:bg-brand-50")}>
                  <Td>
                    <Checkbox checked={t.done} onChange={(v) => updateTask(t.id, { done: v })} ariaLabel={t.done ? "Mark as not done" : "Mark as done"} />
                  </Td>
                  <Td>
                    <p className={cn("font-medium", t.done ? "text-slate-400 line-through" : "text-slate-900")}>{t.title}</p>
                  </Td>
                  <Td>
                    <Badge>{t.kind}</Badge>
                  </Td>
                  <Td className="whitespace-nowrap text-slate-600">{t.relatedTo ?? <span className="text-slate-400">-</span>}</Td>
                  <Td className="whitespace-nowrap">{dueCell(t)}</Td>
                  <Td>
                    <Button size="icon" variant="danger-ghost" onClick={() => deleteTask(t.id)} title="Delete task" aria-label="Delete task">
                      <Trash2 />
                    </Button>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
        <Pagination {...pg} noun="tasks" />
      </Card>
    </div>
  );
}
