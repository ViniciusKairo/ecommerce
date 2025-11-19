import "dotenv/config";
import { app } from "./src/app.js";
import { connectDB } from "./src/config/db.js";
import { connectRedis } from "./src/config/redis.js";

const PORT = process.env.PORT || 4000;

async function start() {
  await connectDB();
  await connectRedis();

  app.listen(PORT, () => {
    console.log(`🚀 Backend rodando na porta ${PORT}`);
  });
}

start();
