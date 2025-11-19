// backend/src/routes/productRoutes.js
import express from "express";
import { z } from "zod";
import { Product } from "../models/Product.js";
import { redisClient } from "../config/redis.js";

const router = express.Router();

// Validação dos dados do produto
const productSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  price: z.number().positive(),
  stock: z.number().int().nonnegative(),

  category: z.string().optional(),

  // Campos específicos para roupas
  size: z.string().optional(),
  color: z.string().optional(),
  gender: z.enum(["Masculino", "Feminino", "Unissex"]).optional(),
  sku: z.string().optional(),
  isActive: z.boolean().optional()
});

// Chave de sessão no Redis
const PRODUCTS_CACHE_KEY = "session:products";

// Helpers para trabalhar com a lista de sessão no Redis
async function getSessionProducts() {
  const cached = await redisClient.get(PRODUCTS_CACHE_KEY);
  if (!cached) return [];
  try {
    return JSON.parse(cached);
  } catch {
    return [];
  }
}

async function saveSessionProducts(list) {
  // TTL de 60 segundos: depois disso a sessão expira no Redis
  await redisClient.setEx(PRODUCTS_CACHE_KEY, 60, JSON.stringify(list));
}

// ----------------------------------------------------------------------
//  Criar produto  (MongoDB + adiciona na sessão do Redis)
// ----------------------------------------------------------------------
router.post("/", async (req, res) => {
  try {
    const parsed = productSchema.parse(req.body);
    const product = await Product.create(parsed);

    // Estoque inicial no Redis (controle em tempo real)
    await redisClient.set(`stock:${product._id}`, String(product.stock ?? 0));

    // Adiciona o produto criado na lista de sessão (no topo)
    let session = await getSessionProducts();
    session = session.filter((p) => p._id !== product._id.toString());
    session.unshift(product);
    await saveSessionProducts(session);

    res.status(201).json(product);
  } catch (err) {
    console.error(err);
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors });
    }
    res.status(500).json({ error: "Erro ao criar produto" });
  }
});

// ----------------------------------------------------------------------
//  Listagem da SESSÃO (Visão rápida) - SOMENTE Redis
// ----------------------------------------------------------------------
router.get("/", async (req, res) => {
  try {
    const session = await getSessionProducts();
    console.log("📦 Sessão da tela (Redis):", session.length, "itens");
    return res.json(session);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao listar produtos da sessão" });
  }
});

// ----------------------------------------------------------------------
//  Consulta de estoque COMPLETA (SEM CACHE) - direto do MongoDB
// ----------------------------------------------------------------------
router.get("/no-cache", async (req, res) => {
  try {
    const query = {};

    // Filtros opcionais
    if (req.query.name) {
      query.name = { $regex: req.query.name, $options: "i" };
    }

    if (req.query.category) {
      query.category = req.query.category;
    }

    if (req.query.size) {
      query.size = req.query.size;
    }

    if (req.query.color) {
      query.color = req.query.color;
    }

    if (req.query.gender) {
      query.gender = req.query.gender;
    }

    if (req.query.sku) {
      query.sku = { $regex: req.query.sku, $options: "i" };
    }

    if (req.query.isActive) {
      query.isActive = req.query.isActive === "true";
    }

    const products = await Product.find(query).sort({ name: 1 });
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao listar produtos (sem cache)" });
  }
});

// ----------------------------------------------------------------------
//  Buscar 1 produto por ID
// ----------------------------------------------------------------------
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res.status(404).json({ error: "Produto não encontrado" });
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "ID inválido" });
  }
});

// ----------------------------------------------------------------------
//  Atualizar produto (MongoDB + atualiza sessão)
// ----------------------------------------------------------------------
router.put("/:id", async (req, res) => {
  try {
    const parsed = productSchema.partial().parse(req.body);
    const product = await Product.findByIdAndUpdate(req.params.id, parsed, {
      new: true
    });

    if (!product)
      return res.status(404).json({ error: "Produto não encontrado" });

    // Atualiza estoque em Redis se veio no corpo
    if (typeof parsed.stock === "number") {
      await redisClient.set(`stock:${product._id}`, String(parsed.stock));
    }

    // Atualiza lista de sessão
    let session = await getSessionProducts();
    session = session.filter((p) => p._id !== product._id.toString());
    session.unshift(product);
    await saveSessionProducts(session);

    res.json(product);
  } catch (err) {
    console.error(err);
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors });
    }
    res.status(500).json({ error: "Erro ao atualizar produto" });
  }
});

// ----------------------------------------------------------------------
//  Deletar produto (MongoDB + remove da sessão + limpa estoque do Redis)
// ----------------------------------------------------------------------
router.delete("/:id", async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product)
      return res.status(404).json({ error: "Produto não encontrado" });

    // Remove estoque do Redis
    await redisClient.del(`stock:${product._id}`);

    // Remove da lista de sessão
    let session = await getSessionProducts();
    session = session.filter((p) => p._id !== product._id.toString());
    await saveSessionProducts(session);

    res.json({ message: "Produto removido" });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "ID inválido" });
  }
});

// ----------------------------------------------------------------------
//  Diminuir estoque (Redis em tempo real + persiste no Mongo + atualiza sessão)
// ----------------------------------------------------------------------
router.post("/:id/decrease-stock", async (req, res) => {
  try {
    const { amount } = req.body;
    const qty = Number(amount) || 1;

    const productId = req.params.id;
    const key = `stock:${productId}`;

    // Garante que a chave de estoque existe; se não, inicializa com valor do Mongo
    let currentStock = await redisClient.get(key);
    if (currentStock === null) {
      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({ error: "Produto não encontrado" });
      }
      currentStock = String(product.stock ?? 0);
      await redisClient.set(key, currentStock);
    }

    // Decrementa no Redis
    const newStock = await redisClient.decrBy(key, qty);

    if (newStock < 0) {
      // Volta o decremento se passar do limite
      await redisClient.incrBy(key, qty);
      return res.status(400).json({ error: "Estoque insuficiente" });
    }

    // Atualiza estoque no MongoDB
    await Product.findByIdAndUpdate(productId, { stock: newStock });

    // Busca versão atualizada do produto e atualiza lista de sessão
    const updated = await Product.findById(productId);
    if (updated) {
      let session = await getSessionProducts();
      session = session.filter((p) => p._id !== updated._id.toString());
      session.unshift(updated);
      await saveSessionProducts(session);
    }

    return res.json({ stock: newStock });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Erro ao diminuir estoque" });
  }
});

export default router;
