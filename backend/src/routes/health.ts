import { Router } from "express";
import { sequelize } from "../models";

const router = Router();

router.get("/", async (_req, res) => {
  let db = "disconnected";
  try {
    await sequelize.authenticate();
    db = "connected";
  } catch {
    // DB not reachable; API still reports it is up
  }
  res.json({ status: "ok", db });
});

export default router;
