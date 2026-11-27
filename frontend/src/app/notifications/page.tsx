"use client";

import { Bell, CheckCheck } from "lucide-react";
import { useState } from "react";
import { PushSettings } from "@/components/PushSettings";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  EmptyState,
  FilterPills,
  IconChip,
  PageHeader,
  Pagination,
  RowsPerPage,
  usePagination,
} from "@/components/ui";
import { KIND_ICON, KIND_LABEL, relativeDay, type NotificationKind } from "@/lib/notifications";
import { useNotifications } from "@/lib/useNotifications";
import { cn } from "@/lib/utils";

type Filter = "all" | "unread" | NotificationKind;


export default function NotificationsPage() {
  const { items, unreadCount, markRead, markAllRead } = useNotifications();
  const [filter, setFilter] = useState<Filter>("all");

  const list = items.filter((n) => (filter === "all" ? true : filter === "unread" ? !n.read : n.kind === filter));
  const pg = usePagination(list, filter);

  const kinds: NotificationKind[] = ["renewal", "task", "lead", "birthday"];
  const tabs: { value: Filter; label: string; count: number }[] = [
    { value: "all", label: "All", count: items.length },
    { value: "unread", label: "Unread", count: unreadCount },
    ...kinds.map((k) => ({ value: k as Filter, label: KIND_LABEL[k], count: items.filter((n) => n.kind === k).length })),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle={unreadCount ? `${unreadCount} unread` : "You are all caught up"}
        icon={<Bell />}
        actions={
          <Button variant="secondary" onClick={markAllRead} disabled={unreadCount === 0}>
            <CheckCheck /> Mark all as read
          </Button>
        }
      />

      <PushSettings />

      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0 flex-1">
          <FilterPills options={tabs} value={filter} onChange={setFilter} />
        </div>
        <div className="hidden pb-2 sm:block">
          <RowsPerPage size={pg.size} setSize={pg.setSize} />
        </div>
      </div>

      <Card className="overflow-hidden">
        {list.length === 0 ? (
          <EmptyState icon={<Bell />} title={filter === "unread" ? "No unread notifications" : "No notifications here"} text="New reminders will show up here." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {pg.pageItems.map((n) => {
              const Icon = KIND_ICON[n.kind];
              return (
                <li key={n.id} className={cn("relative flex gap-4 px-5 py-4 transition-colors hover:bg-slate-50", !n.read && "bg-brand-50/40")}>
                  {!n.read && <span className="absolute inset-y-0 left-0 w-0.5 bg-brand-500" />}
                  <IconChip size="sm" tone={n.tone}>
                    <Icon />
                  </IconChip>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className={cn("text-sm", n.read ? "font-medium text-slate-700" : "font-semibold text-slate-900")}>{n.title}</p>
                      <span className="shrink-0 text-xs text-slate-400">{relativeDay(n.date)}</span>
                    </div>
                    <p className="mt-0.5 text-sm text-slate-500">{n.body}</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <Badge>{KIND_LABEL[n.kind]}</Badge>
                      <ButtonLink href={n.href} size="sm" variant="soft" onClick={() => markRead([n.id])}>
                        Open
                      </ButtonLink>
                      {!n.read && (
                        <Button size="sm" variant="ghost" onClick={() => markRead([n.id])}>
                          Mark as read
                        </Button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <Pagination {...pg} noun="notifications" />
      </Card>
    </div>
  );
}
