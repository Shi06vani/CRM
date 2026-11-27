# CRM

- `frontend/` – Next.js 15 (App Router) + TypeScript + Tailwind CSS
- `backend/` – Node.js + Express 5 + TypeScript + Sequelize (MySQL)

## Run locally

1. Start MySQL from XAMPP and create the database: `CREATE DATABASE crm_db;`
2. Backend: `cd backend && npm run dev` → http://localhost:5000/api/health
3. Frontend: `cd frontend && npm run dev` → http://localhost:3000

Config lives in `backend/.env` and `frontend/.env.local` (see the `.env.example` files).
