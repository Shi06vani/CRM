/* BimaDesk push service worker.
 * Firebase Cloud Messaging delivers web pushes to this worker. We show the
 * notification ourselves (no extra SDK needed) and open the right page on click.
 */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (e) {
    payload = { notification: { title: "BimaDesk", body: event.data ? event.data.text() : "" } };
  }
  const n = payload.notification || {};
  const d = payload.data || {};
  const title = n.title || d.title || "BimaDesk";
  const url = d.url || (payload.fcmOptions && payload.fcmOptions.link) || "/notifications";

  event.waitUntil(
    self.registration.showNotification(title, {
      body: n.body || d.body || "",
      icon: "/icon.svg",
      badge: "/icon.svg",
      tag: d.tag || undefined,
      data: { url },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/notifications";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ("focus" in client) {
          client.navigate(url);
          return client.focus();
        }
      }
      return self.clients.openWindow(url);
    })
  );
});
