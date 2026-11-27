"use client";

import { BarChart3, Bell, CalendarClock, CheckCheck, CheckSquare, ChevronDown, FileText, LayoutDashboard, LogOut, Menu,  UserPlus, Users, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { PUBLIC_ROUTES, useAuth } from "@/lib/auth";
import { claimDailyDigest, dailyDigestEnabled, notificationPermission, showBrowserNotification } from "@/lib/firebase";
import { isRenewalDue } from "@/lib/insurance";
import { KIND_ICON, relativeDay } from "@/lib/notifications";
import { useStore } from "@/lib/store";
import { useNotifications } from "@/lib/useNotifications";
import { cn, daysUntil, todayISO } from "@/lib/utils";
import { Logo } from "./Logo";
import { IconChip, Spinner } from "./ui";

export const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/renewals", label: "Renewals", icon: CalendarClock },
  { href: "/leads", label: "Leads", icon: UserPlus },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/policies", label: "Policies", icon: FileText },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/reports", label: "Reports", icon: BarChart3 },
] as const;

/* ---------------- helpers ---------------- */

function useClickOutside(ref: RefObject<HTMLElement | null>, open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && onClose();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [ref, open, onClose]);
}

const initialsOf = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

/* ---------------- sidebar ---------------- */

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { policies, tasks } = useStore();
  const { unreadCount } = useNotifications();
  const today = todayISO();
  const counts: Record<string, { n: number; urgent: boolean }> = {
    "/notifications": { n: unreadCount, urgent: false },
    "/renewals": { n: policies.filter((p) => isRenewalDue(p) && p.renewalStatus !== "Lost" && daysUntil(p.endDate) <= 7).length, urgent: true },
    "/tasks": { n: tasks.filter((t) => !t.done && t.due <= today).length, urgent: false },
  };

  return (
    <nav className="space-y-1">
      <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Menu</p>
      {NAV.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        const Icon = item.icon;
        const count = counts[item.href];
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
            )}
          >
            {active && <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-brand-400" />}
            <Icon className={cn("h-[18px] w-[18px]", active ? "text-brand-300" : "text-slate-500")} />
            <span className="flex-1">{item.label}</span>
            {count?.n ? (
              <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold text-white", count.urgent ? "bg-red-500" : "bg-brand-500")}>{count.n}</span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

function Brand({ light }: { light?: boolean }) {
  return (
    <Link href="/" aria-label="BimaDesk home">
      <Logo light={light} />
    </Link>
  );
}

/* ---------------- top bar: notifications ---------------- */

function NotificationMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { items, unreadCount, markRead, markAllRead } = useNotifications();
  useClickOutside(ref, open, () => setOpen(false));

  // Unread first, then the rest; show a short list
  const list = [...items.filter((n) => !n.read), ...items.filter((n) => n.read)].slice(0, 6);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "relative flex h-10 w-10 items-center justify-center rounded-full border bg-white text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-900",
          open ? "border-brand-300 text-brand-700 ring-4 ring-brand-100" : "border-slate-200"
        )}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={open}
      >
        <Bell className="h-[18px] w-[18px]" />
        {unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-semibold leading-none text-white ring-2 ring-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="animate-fade-in absolute right-0 top-12 z-40 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <p className="font-semibold text-slate-900">Notifications</p>
              <p className="text-xs text-slate-500">{unreadCount ? `${unreadCount} unread` : "You are all caught up"}</p>
            </div>
            {unreadCount > 0 && (
              <button onClick={markAllRead} className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700">
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </button>
            )}
          </div>

          {list.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-slate-500">No notifications</p>
          ) : (
            <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
              {list.map((n) => {
                const Icon = KIND_ICON[n.kind];
                return (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => {
                        markRead([n.id]);
                        setOpen(false);
                        router.push(n.href);
                      }}
                      className={cn("flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50", !n.read && "bg-brand-50/40")}
                    >
                      <IconChip size="sm" tone={n.tone}>
                        <Icon />
                      </IconChip>
                      <span className="min-w-0 flex-1">
                        <span className={cn("block truncate text-sm", n.read ? "text-slate-600" : "font-semibold text-slate-900")}>{n.title}</span>
                        <span className="mt-0.5 block text-xs text-slate-400">{relativeDay(n.date)}</span>
                      </span>
                      {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-500" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <Link
            href="/notifications"
            onClick={() => setOpen(false)}
            className="block border-t border-slate-100 px-4 py-2.5 text-center text-sm font-medium text-brand-600 hover:bg-slate-50"
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
}

/* ---------------- top bar: profile ---------------- */

function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const { tasks } = useStore();
  const { unreadCount } = useNotifications();
  useClickOutside(ref, open, () => setOpen(false));
  if (!user) return null;

  const today = todayISO();
  const tasksDue = tasks.filter((t) => !t.done && t.due <= today).length;
  const close = () => setOpen(false);

  const item = "flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900";
  const count = (n: number) =>
    n > 0 ? <span className="ml-auto rounded-md bg-slate-100 px-1.5 text-xs font-medium text-slate-600 tabular">{n}</span> : null;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex h-10 items-center gap-2 rounded-full border bg-white pl-1 pr-1 transition-colors hover:border-slate-300 md:pr-3",
          open ? "border-brand-300 ring-4 ring-brand-100" : "border-slate-200"
        )}
        aria-label="Profile menu"
        aria-expanded={open}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white">{initialsOf(user.name)}</span>
        <span className="hidden max-w-32 truncate text-sm font-medium text-slate-800 md:block">{user.name}</span>
        <ChevronDown className={cn("hidden h-4 w-4 text-slate-400 transition-transform md:block", open && "rotate-180")} />
      </button>

      {open && (
        <div className="animate-fade-in absolute right-0 top-12 z-40 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">
          {/* Who */}
          <div className="flex items-center gap-3 px-4 pb-3 pt-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">{initialsOf(user.name)}</span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
          </div>

          {/* Details */}
          <dl className="mx-4 mb-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 rounded-lg bg-slate-50 px-3 py-2.5 text-xs">
            <dt className="text-slate-500">Agency</dt>
            <dd className="truncate text-right font-medium text-slate-800">{user.agency}</dd>
            <dt className="text-slate-500">Role</dt>
            <dd className="text-right font-medium text-slate-800">{user.role}</dd>
            {user.phone && (
              <>
                <dt className="text-slate-500">Mobile</dt>
                <dd className="text-right font-medium text-slate-800 tabular">{user.phone}</dd>
              </>
            )}
          </dl>

          {/* Links */}
          <div className="border-t border-slate-100 p-1.5">
            <Link href="/notifications" onClick={close} className={item}>
              <Bell className="h-4 w-4 text-slate-400" /> Notifications {count(unreadCount)}
            </Link>
            <Link href="/tasks" onClick={close} className={item}>
              <CheckSquare className="h-4 w-4 text-slate-400" /> My tasks {count(tasksDue)}
            </Link>
          </div>

          <div className="border-t border-slate-100 p-1.5">
            <Link href="/logout" className="flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50">
              <LogOut className="h-4 w-4" /> Log out
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function TopBar({ onMenu }: { onMenu: () => void }) {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-2">
        <button onClick={onMenu} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>
        <div className="lg:hidden">
          <Brand light />
        </div>
        <p className="hidden truncate text-sm text-slate-500 lg:block">
          <span className="font-medium text-slate-900">{user?.agency}</span>
        </p>
      </div>
      <div className="flex items-center gap-3">
        <NotificationMenu />
        
        <ProfileMenu />
      </div>
    </header>
  );
}

/* ---------------- daily summary ---------------- */

/** Once a day, a browser notification that sums up what needs attention */
function DailyDigest() {
  const { items } = useNotifications();
  const { ready } = useStore();
  useEffect(() => {
    if (!ready || notificationPermission() !== "granted" || !dailyDigestEnabled()) return;
    const overdue = items.filter((n) => n.kind === "renewal" && n.tone === "danger").length;
    const dueSoon = items.filter((n) => n.kind === "renewal" && n.tone === "warning").length;
    const tasks = items.filter((n) => n.kind === "task").length;
    if (!overdue && !dueSoon && !tasks) return;
    if (!claimDailyDigest(todayISO())) return;
    const parts = [overdue && `${overdue} overdue`, dueSoon && `${dueSoon} renewals this week`, tasks && `${tasks} tasks due`].filter(Boolean);
    showBrowserNotification("Your BimaDesk summary for today", parts.join(" · "), "/notifications");
  }, [ready, items]);
  return null;
}

/* ---------------- shell ---------------- */

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { ready } = useStore();
  const { user, ready: authReady } = useAuth();
  const isPublic = PUBLIC_ROUTES.includes(pathname);

  useEffect(() => setOpen(false), [pathname]);

  // Route guard: app pages need a login; login/signup are skipped when already logged in
  useEffect(() => {
    if (!authReady) return;
    if (!user && !isPublic) router.replace("/login");
    if (user && (pathname === "/login" || pathname === "/signup")) router.replace("/");
  }, [authReady, user, isPublic, pathname, router]);

  if (isPublic) return <>{children}</>;

  if (!authReady || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <Spinner className="h-8 w-8 border-[3px] border-brand-200 border-t-brand-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col bg-navy-900 px-3 py-5 lg:flex">
        <div className="mb-8 px-2">
          <Brand />
        </div>
        <NavLinks />
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-navy-900 px-3 py-5 shadow-xl">
            <div className="mb-8 flex items-center justify-between px-2">
              <Brand />
              <button onClick={() => setOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-white/10" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <NavLinks onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <DailyDigest />
      <div className="lg:pl-60">
        <TopBar onMenu={() => setOpen(true)} />
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {ready ? (
            children
          ) : (
            <div className="flex justify-center py-20">
              <Spinner />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
