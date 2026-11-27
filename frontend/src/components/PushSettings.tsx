"use client";

import { BellRing, CheckCircle2, Send, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import {
  dailyDigestEnabled,
  disablePush,
  enableNotifications,
  firebaseConfigured,
  notificationPermission,
  savedToken,
  setDailyDigest,
  showBrowserNotification,
  type Permission,
} from "@/lib/firebase";
import { Badge, Button, Card, CardHeader, Checkbox } from "./ui";

const PERMISSION_LABEL: Record<Permission, { text: string; tone: "success" | "danger" | "neutral" | "warning" }> = {
  granted: { text: "Allowed", tone: "success" },
  denied: { text: "Blocked", tone: "danger" },
  default: { text: "Not asked yet", tone: "neutral" },
  unsupported: { text: "Not supported", tone: "warning" },
};

/** Card on the Notifications page: browser permission, Firebase push, test, daily summary */
export function PushSettings() {
  const { user } = useAuth();
  const [permission, setPermission] = useState<Permission>("default");
  const [token, setToken] = useState<string | null>(null);
  const [digest, setDigest] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "danger"; text: string } | null>(null);

  useEffect(() => {
    setPermission(notificationPermission());
    setToken(savedToken());
    setDigest(dailyDigestEnabled());
  }, []);

  const enable = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await enableNotifications(user?.email);
      setPermission(res.permission);
      setToken(res.token);
      if (res.permission !== "granted") setMessage({ tone: "danger", text: "Permission was not given. Allow notifications from the lock icon in the address bar." });
      else setMessage({ tone: "success", text: res.token ? "Notifications are on, and this device is registered for Firebase push." : "Browser notifications are on." });
    } catch (e) {
      setMessage({ tone: "danger", text: (e as Error).message || "Could not turn on notifications." });
    } finally {
      setBusy(false);
    }
  };

  const test = async () => {
    const ok = await showBrowserNotification("BimaDesk test notification", "Notifications are working. Renewal reminders will look like this.", "/renewals");
    setMessage(ok ? { tone: "success", text: "Test notification sent. Check your screen corner." } : { tone: "danger", text: "Allow notifications first." });
  };

  const turnOffPush = async () => {
    setBusy(true);
    await disablePush();
    setToken(null);
    setBusy(false);
    setMessage({ tone: "success", text: "Firebase push turned off for this device." });
  };

  const p = PERMISSION_LABEL[permission];

  return (
    <Card>
      <CardHeader title="Push notifications" subtitle="Get renewal and task alerts even when this tab is not open" icon={<BellRing />} />
      <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-[1fr_auto]">
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 p-3">
            <dt className="text-xs font-medium text-slate-500">Browser permission</dt>
            <dd className="mt-1.5">
              <Badge tone={p.tone} dot>
                {p.text}
              </Badge>
            </dd>
          </div>
          <div className="rounded-lg border border-slate-200 p-3">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Smartphone className="h-3.5 w-3.5" /> Firebase push (FCM)
            </dt>
            <dd className="mt-1.5">
              {!firebaseConfigured ? (
                <Badge tone="warning" dot>
                  Not set up
                </Badge>
              ) : token ? (
                <Badge tone="success" dot>
                  This device is registered
                </Badge>
              ) : (
                <Badge dot>Not registered</Badge>
              )}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <Checkbox
              checked={digest}
              onChange={(v) => {
                setDigest(v);
                setDailyDigest(v);
              }}
              label={
                <>
                  <span className="font-medium text-slate-800">Daily summary</span>
                  <span className="block text-xs text-slate-500">Once a day, show a notification with overdue renewals and today&apos;s tasks when you open BimaDesk.</span>
                </>
              }
            />
          </div>
          {permission === "denied" && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700 sm:col-span-2">
              Notifications are blocked for this site. Click the lock icon next to the address bar, set Notifications to Allow, then reload the page.
            </p>
          )}
          {!firebaseConfigured && (
            <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 sm:col-span-2">
              To get pushes when the app is closed, add your Firebase web app keys to <code className="font-mono">frontend/.env.local</code> (see{" "}
              <code className="font-mono">.env.example</code>) and restart the app.
            </p>
          )}
        </dl>

        <div className="flex flex-row flex-wrap items-start gap-2 lg:flex-col lg:items-stretch">
          {permission !== "granted" || (firebaseConfigured && !token) ? (
            <Button onClick={enable} loading={busy} disabled={permission === "unsupported" || permission === "denied"}>
              <BellRing /> Turn on notifications
            </Button>
          ) : (
            <Button variant="soft" disabled>
              <CheckCircle2 /> Notifications on
            </Button>
          )}
          <Button variant="secondary" onClick={test} disabled={permission !== "granted"}>
            <Send /> Send test
          </Button>
          {token && (
            <Button variant="danger-soft" onClick={turnOffPush} disabled={busy}>
              Turn off push
            </Button>
          )}
        </div>

        {message && (
          <p className={`text-sm lg:col-span-2 ${message.tone === "success" ? "text-emerald-700" : "text-red-600"}`} role="status">
            {message.text}
          </p>
        )}
      </div>
    </Card>
  );
}
