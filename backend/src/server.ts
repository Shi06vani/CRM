import { app } from "./app";
import { env } from "./config/env";
import { sequelize } from "./models";

async function start() {
  try {
    await sequelize.authenticate();
    console.log("Database connected");
  } catch (err) {
    console.warn("Database not connected:", (err as Error).message);
  }

  app.listen(env.port, () => {
    console.log(`API running on http://localhost:${env.port}`);
  });
}

start();
