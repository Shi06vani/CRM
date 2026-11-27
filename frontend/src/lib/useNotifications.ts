"use client";

import { useMemo } from "react";
import { buildNotifications } from "./notifications";
import { useStore } from "./store";

/** All notifications with their read state, plus helpers */
export function useNotifications() {
  const { policies, customers, tasks, leads, readNotifications, markNotificationsRead } = useStore();
  const items = useMemo(() => {
    const read = new Set(readNotifications);
    return buildNotifications({ policies, customers, tasks, leads }).map((n) => ({ ...n, read: read.has(n.id) }));
  }, [policies, customers, tasks, leads, readNotifications]);

  const unread = items.filter((n) => !n.read);
  return {
    items,
    unreadCount: unread.length,
    markRead: (ids: string[]) => markNotificationsRead(ids),
    markAllRead: () => markNotificationsRead(unread.map((n) => n.id)),
  };
}
