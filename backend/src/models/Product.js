import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },

    // 💰 Preço e estoque
    price: { type: Number, required: true },
    stock: { type: Number, required: true, default: 0 },

    // 🏷️ Categoria / tipo de peça
    category: { type: String },

    // 👕 Campos específicos para roupas
    size: { type: String },          // Ex.: P, M, G, 38, 40
    color: { type: String },         // Ex.: Preto, Azul-marinho
    gender: { type: String },        // Ex.: Masculino, Feminino, Unissex
    sku: { type: String },           // Código interno do produto

    // Ativo/inativo (caso queira desativar sem apagar)
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const Product = mongoose.model("Product", productSchema);
