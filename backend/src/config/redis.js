import { createClient } from "redis";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

export const redisClient = createClient({
  url: redisUrl
});

redisClient.on("error", (err) => {
  console.error("❌ Erro no Redis:", err.message);
});

export async function connectRedis() {
  try {
    await redisClient.connect();
    console.log("✅ Conectado ao Redis");
  } catch (err) {
    console.error("❌ Falha ao conectar ao Redis:", err.message);
  }
}
