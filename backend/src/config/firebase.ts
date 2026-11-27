import { cert, getApps, initializeApp, type ServiceAccount } from "firebase-admin/app";
import { getMessaging, type Messaging } from "firebase-admin/messaging";
import { env } from "./env";

/**
 * Firebase Admin, used to send push notifications (FCM).
 * Get a key from Firebase console > Project settings > Service accounts > Generate new private key,
 * then put it in backend/.env (see .env.example). Never commit that key.
 */
function serviceAccount(): ServiceAccount | null {
  const { serviceAccountBase64, projectId, clientEmail, privateKey } = env.firebase;
  if (serviceAccountBase64) {
    const json = JSON.parse(Buffer.from(serviceAccountBase64, "base64").toString("utf8"));
    return { projectId: json.project_id, clientEmail: json.client_email, privateKey: json.private_key };
  }
  if (projectId && clientEmail && privateKey) return { projectId, clientEmail, privateKey };
  return null;
}

let messaging: Messaging | null | undefined;

/** Returns null when Firebase is not configured, so the API can answer clearly instead of crashing */
export function getFcm(): Messaging | null {
  if (messaging !== undefined) return messaging;
  try {
    const account = serviceAccount();
    if (!account) return (messaging = null);
    const app = getApps()[0] ?? initializeApp({ credential: cert(account) });
    messaging = getMessaging(app);
  } catch (err) {
    console.warn("Firebase Admin could not start:", (err as Error).message);
    messaging = null;
  }
  return messaging;
}
