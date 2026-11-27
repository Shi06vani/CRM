"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { buildSeed } from "./seed";
import type { Customer, Lead, Policy, Task } from "./types";
import { addMonths, todayISO, uid } from "./utils";

interface Data {
  leads: Lead[];
  customers: Customer[];
  policies: Policy[];
  tasks: Task[];
  /** Notification ids the user has already seen */
  readNotifications: string[];
}

interface Store extends Data {
  ready: boolean;
  addLead: (l: Omit<Lead, "id" | "createdAt">) => void;
  updateLead: (id: string, patch: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
  addCustomer: (c: Omit<Customer, "id" | "createdAt" | "family" | "documents"> & Partial<Pick<Customer, "family" | "documents">>) => string;
  updateCustomer: (id: string, patch: Partial<Customer>) => void;
  addPolicy: (p: Omit<Policy, "id" | "renewedCount" | "renewalStatus"> & Partial<Pick<Policy, "renewalStatus">>) => void;
  updatePolicy: (id: string, patch: Partial<Policy>) => void;
  renewPolicy: (id: string, opts: { premium: number; endDate: string; ncb?: number }) => void;
  addTask: (t: Omit<Task, "id" | "done">) => string;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  markNotificationsRead: (ids: string[]) => void;
  resetDemo: () => void;
}

const KEY = "crm-data-v1";
const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>({ leads: [], customers: [], policies: [], tasks: [], readNotifications: [] });
  const [ready, setReady] = useState(false);

  // Load once on the client (backend will replace this later)
  useEffect(() => {
    let loaded: Data | null = null;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) loaded = JSON.parse(raw) as Data;
    } catch {
      loaded = null;
    }
    setData(loaded ? { ...loaded, readNotifications: loaded.readNotifications ?? [] } : { ...buildSeed(), readNotifications: [] });
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      // storage unavailable: app still works for this session
    }
  }, [data, ready]);

  const patchList = useCallback(
    <K extends keyof Data>(key: K, fn: (list: Data[K]) => Data[K]) =>
      setData((d) => ({ ...d, [key]: fn(d[key]) })),
    []
  );

  const store = useMemo<Store>(
    () => ({
      ...data,
      ready,
      addLead: (l) => patchList("leads", (list) => [{ ...l, id: uid("l"), createdAt: todayISO() }, ...list]),
      updateLead: (id, patch) => patchList("leads", (list) => list.map((x) => (x.id === id ? { ...x, ...patch } : x))),
      deleteLead: (id) => patchList("leads", (list) => list.filter((x) => x.id !== id)),
      addCustomer: (c) => {
        const id = uid("c");
        patchList("customers", (list) => [
          { family: [], documents: [], ...c, id, createdAt: todayISO() },
          ...list,
        ]);
        return id;
      },
      updateCustomer: (id, patch) =>
        patchList("customers", (list) => list.map((x) => (x.id === id ? { ...x, ...patch } : x))),
      addPolicy: (p) =>
        patchList("policies", (list) => [{ renewalStatus: "Pending", ...p, id: uid("p"), renewedCount: 0 }, ...list]),
      updatePolicy: (id, patch) =>
        patchList("policies", (list) => list.map((x) => (x.id === id ? { ...x, ...patch } : x))),
      renewPolicy: (id, { premium, endDate, ncb }) =>
        patchList("policies", (list) =>
          list.map((x) =>
            x.id === id
              ? {
                  ...x,
                  premium,
                  startDate: addMonths(endDate, -12),
                  endDate,
                  ncb: ncb ?? x.ncb,
                  status: "Active",
                  renewalStatus: "Pending",
                  lostReason: undefined,
                  renewedCount: x.renewedCount + 1,
                  lastRenewedAt: todayISO(),
                }
              : x
          )
        ),
      addTask: (t) => {
        const id = uid("t");
        patchList("tasks", (list) => [{ ...t, id, done: false }, ...list]);
        return id;
      },
      updateTask: (id, patch) => patchList("tasks", (list) => list.map((x) => (x.id === id ? { ...x, ...patch } : x))),
      deleteTask: (id) => patchList("tasks", (list) => list.filter((x) => x.id !== id)),
      markNotificationsRead: (ids) =>
        patchList("readNotifications", (list) => Array.from(new Set([...list, ...ids]))),
      resetDemo: () => setData({ ...buildSeed(), readNotifications: [] }),
    }),
    [data, ready, patchList]
  );

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const s = useContext(StoreContext);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}
