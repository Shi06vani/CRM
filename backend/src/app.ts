import express from "express";
import cors from "cors";
import { env } from "./config/env";
import healthRouter from "./routes/health";
import notificationsRouter from "./routes/notifications";

export const app = express();

app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json());

app.use("/api/health", healthRouter);
app.use("/api/notifications", notificationsRouter);
