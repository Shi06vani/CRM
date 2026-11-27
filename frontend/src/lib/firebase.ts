"use client";

/**
 * FIREBASE PUSH NOTIFICATIONS (Firebase Cloud Messaging).
 *
 * Setup: create a Firebase project -> add a Web app -> copy its config into
 * frontend/.env.local (see .env.example). Under Project settings -> Cloud Messaging
 * -> Web Push certificates, generate a key pair and paste it as NEXT_PUBLIC_FIREBASE_VAPID_KEY.
 *
 * Browser notifications (test + daily summary) work even without Firebase;
 * Firebase is needed for pushes sent by the server when the app is closed.
 */
import { getApps, initializeApp, type FirebaseOptions } from "firebase/app";
import { deleteToken, getMessaging, getToken, isSupported } from "firebase/messaging";
import { API_URL } from "./api";

const config: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
const VAPID_KEY = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;

export const firebaseConfigured = Boolean(config.apiKey && config.projectId && config.messagingSenderId && config.appId && VAPID_KEY);

const SW_URL = "/firebase-messaging-sw.js";
const TOKEN_KEY = "crm-fcm-token";

export type Permission = "unsupported" | "default" | "granted" | "denied";

export function notificationPermission(): Permission {
  if (typeof window === "undefined" || !("Notification" in window) || !("serviceWorker" in navigator)) return "unsupported";
  return Notification.permission;
}

export function savedToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

async function registration() {
  const existing = await navigator.serviceWorker.getRegistration(SW_URL);
  const reg = existing ?? (await navigator.serviceWorker.register(SW_URL));
  await navigator.serviceWorker.ready;
  return reg;
}

/** Ask permission; when Firebase is configured also get an FCM token and send it to the backend. */
export async function enableNotifications(userEmail?: string): Promise<{ permission: Permission; token: string | null }> {
  if (notificationPermission() === "unsupported") throw new Error("This browser does not support notifications.");
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return { permission, token: null };

  const reg = await registration();
  if (!firebaseConfigured || !(await isSupported())) return { permission, token: null };

  const app = getApps()[0] ?? initializeApp(config);
  const token = await getToken(getMessaging(app), { vapidKey: VAPID_KEY, serviceWorkerRegistration: reg });
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // ignore
  }
  // Tell the backend so it can push to this device (fails quietly if the API is not running)
  fetch(`${API_URL}/notifications/tokens`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, email: userEmail }),
  }).catch(() => undefined);
  return { permission, token };
}

/** Stop Firebase pushes on this device */
export async function disablePush() {
  const token = savedToken();
  if (firebaseConfigured && (await isSupported())) {
    const app = getApps()[0] ?? initializeApp(config);
    await deleteToken(getMessaging(app)).catch(() => undefined);
  }
  if (token) {
    fetch(`${API_URL}/notifications/tokens`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    }).catch(() => undefined);
  }
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

/** Show a notification from this browser (no server needed) */
export async function showBrowserNotification(title: string, body: string, url = "/notifications") {
  if (notificationPermission() !== "granted") return false;
  const reg = await registration();
  await reg.showNotification(title, { body, icon: "/icon.svg", badge: "/icon.svg", data: { url }, tag: url });
  return true;
}

/* ---------- Daily summary preference ---------- */

const DIGEST_KEY = "crm-daily-digest";
const DIGEST_LAST = "crm-daily-digest-last";

export function dailyDigestEnabled() {
  try {
    return localStorage.getItem(DIGEST_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setDailyDigest(on: boolean) {
  try {
    localStorage.setItem(DIGEST_KEY, on ? "on" : "off");
  } catch {
    // ignore
  }
}

/** True once per day: used so the summary notification is not repeated */
export function claimDailyDigest(today: string) {
  try {
    if (localStorage.getItem(DIGEST_LAST) === today) return false;
    localStorage.setItem(DIGEST_LAST, today);
    return true;
  } catch {
    return false;
  }
}
