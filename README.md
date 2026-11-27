# CRM

- `frontend/` – Next.js 15 (App Router) + TypeScript + Tailwind CSS
- `backend/` – Node.js + Express 5 + TypeScript + Sequelize (MySQL)

## Run locally

1. Start MySQL from XAMPP and create the database: `CREATE DATABASE crm_db;`
2. Backend: `cd backend && npm run dev` → http://localhost:5000/api/health
3. Frontend: `cd frontend && npm run dev` → http://localhost:3000

Config lives in `backend/.env` and `frontend/.env.local` (see the `.env.example` files).

## Push notifications (Firebase Cloud Messaging)

Browser notifications (test button + daily summary) work without any setup. For pushes sent by
the server when the app is closed:

1. Create a project at https://console.firebase.google.com and add a **Web app**.
2. Copy the web app config into `frontend/.env.local` (`NEXT_PUBLIC_FIREBASE_*`).
3. Project settings → **Cloud Messaging** → Web Push certificates → *Generate key pair* → put it in
   `NEXT_PUBLIC_FIREBASE_VAPID_KEY`.
4. Project settings → **Service accounts** → *Generate new private key* → put it in `backend/.env`
   (`FIREBASE_SERVICE_ACCOUNT_BASE64`, or the three `FIREBASE_*` fields). Never commit this key.
5. Restart both apps, open **Notifications** → *Turn on notifications*.
6. Send a push: `POST http://localhost:5000/api/notifications/send` with
   `{ "title": "Renewal due", "body": "Ramesh ji's policy renews in 4 days", "url": "/renewals" }`.

Check setup with `GET /api/notifications/status`.
