import { Router } from "express";
import { getFcm } from "../config/firebase";

/**
 * Push notification endpoints.
 * Device tokens are kept in memory for now; they move to a MySQL table
 * (with tenant + user) when auth is built. Protect /send with auth before going live.
 */
const router = Router();
const tokens = new Map<string, { email?: string; createdAt: string }>();

router.get("/status", (_req, res) => {
  res.json({ firebase: getFcm() ? "configured" : "not-configured", devices: tokens.size });
});

router.post("/tokens", (req, res) => {
  const { token, email } = req.body ?? {};
  if (typeof token !== "string" || token.length < 20) return res.status(400).json({ error: "A valid FCM token is required" });
  tokens.set(token, { email: typeof email === "string" ? email : undefined, createdAt: new Date().toISOString() });
  res.status(201).json({ ok: true, devices: tokens.size });
});

router.delete("/tokens", (req, res) => {
  const { token } = req.body ?? {};
  if (typeof token === "string") tokens.delete(token);
  res.json({ ok: true, devices: tokens.size });
});

/** Send a push: to one token, to all devices of an email, or to every registered device */
router.post("/send", async (req, res) => {
  const fcm = getFcm();
  if (!fcm) return res.status(503).json({ error: "Firebase is not configured on the server" });

  const { title, body, url, token, email } = req.body ?? {};
  if (typeof title !== "string" || !title.trim()) return res.status(400).json({ error: "title is required" });

  const targets = typeof token === "string" ? [token] : [...tokens.entries()].filter(([, v]) => !email || v.email === email).map(([t]) => t);
  if (!targets.length) return res.status(404).json({ error: "No registered devices" });

  const result = await fcm.sendEachForMulticast({
    tokens: targets,
    notification: { title, body: typeof body === "string" ? body : "" },
    data: { url: typeof url === "string" ? url : "/notifications" },
    webpush: { fcmOptions: { link: typeof url === "string" ? url : "/notifications" } },
  });

  // Forget tokens Firebase says are dead
  result.responses.forEach((r, i) => {
    const code = r.error?.code ?? "";
    if (code.includes("registration-token-not-registered") || code.includes("invalid-registration-token")) tokens.delete(targets[i]);
  });

  res.json({ sent: result.successCount, failed: result.failureCount });
});

export default router;
