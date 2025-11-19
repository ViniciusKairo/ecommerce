import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("❌ MONGODB_URI não definido no .env");
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log("✅ Conectado ao MongoDB (online)");
  } catch (err) {
    console.error("❌ Erro ao conectar no MongoDB:", err.message);
    process.exit(1);
  }
}
