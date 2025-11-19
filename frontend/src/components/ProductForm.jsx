// src/components/ProductForm.jsx
import { useState, useEffect } from "react";

const CATEGORY_OPTIONS = [
  "Blusa feminina",
  "Blusa masculina",
  "Camiseta feminina",
  "Camiseta masculina",
  "Calça feminina",
  "Calça masculina",
  "Jaqueta",
  "Vestido",
  "Shorts",
  "Acessórios",
  "Outros"
];

const SIZE_OPTIONS = [
  "PP",
  "P",
  "M",
  "G",
  "GG",
  "XG",
  "34",
  "36",
  "38",
  "40",
  "42",
  "44",
  "Único"
];

const GENDER_OPTIONS = ["Feminino", "Masculino", "Unissex"];

export default function ProductForm({ onSave, editingProduct }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "",
    size: "",
    color: "",
    gender: "Unissex",
    sku: "",
    isActive: true
  });

  useEffect(() => {
    if (editingProduct) {
      setForm({
        name: editingProduct.name || "",
        description: editingProduct.description || "",
        price: editingProduct.price ?? "",
        stock: editingProduct.stock ?? "",
        category: editingProduct.category || "",
        size: editingProduct.size || "",
        color: editingProduct.color || "",
        gender: editingProduct.gender || "Unissex",
        sku: editingProduct.sku || "",
        isActive:
          typeof editingProduct.isActive === "boolean"
            ? editingProduct.isActive
            : true
      });
    } else {
      setForm({
        name: "",
        description: "",
        price: "",
        stock: "",
        category: "",
        size: "",
        color: "",
        gender: "Unissex",
        sku: "",
        isActive: true
      });
    }
  }, [editingProduct]);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSave({
      ...form,
      price: Number(form.price),
      stock: Number(form.stock)
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid">
        {/* Linha 1 */}
        <div className="form-field">
          <label className="form-label">Nome do produto *</label>
          <input
            className="form-input"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            placeholder="Ex.: Blusa oversize básica"
          />
        </div>

        <div className="form-field">
          <label className="form-label">Categoria *</label>
          <select
            className="form-input"
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          >
            <option value="">Selecione...</option>
            {CATEGORY_OPTIONS.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Linha 2 */}
        <div className="form-field">
          <label className="form-label">Preço (R$) *</label>
          <input
            className="form-input"
            type="number"
            step="0.01"
            name="price"
            value={form.price}
            onChange={handleChange}
            required
            placeholder="Ex.: 129.90"
          />
        </div>

        <div className="form-field">
          <label className="form-label">Estoque inicial *</label>
          <input
            className="form-input"
            type="number"
            name="stock"
            value={form.stock}
            onChange={handleChange}
            required
            placeholder="Ex.: 30"
          />
        </div>

        {/* Linha 3 */}
        <div className="form-field">
          <label className="form-label">Tamanho</label>
          <select
            className="form-input"
            name="size"
            value={form.size}
            onChange={handleChange}
          >
            <option value="">Selecione...</option>
            {SIZE_OPTIONS.map((sz) => (
              <option key={sz} value={sz}>
                {sz}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label className="form-label">Cor</label>
          <input
            className="form-input"
            name="color"
            value={form.color}
            onChange={handleChange}
            placeholder="Ex.: Preto, Azul-marinho"
          />
        </div>

        {/* Linha 4 */}
        <div className="form-field">
          <label className="form-label">Gênero</label>
          <select
            className="form-input"
            name="gender"
            value={form.gender}
            onChange={handleChange}
          >
            {GENDER_OPTIONS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label className="form-label">SKU / Código interno</label>
          <input
            className="form-input"
            name="sku"
            value={form.sku}
            onChange={handleChange}
            placeholder="Ex.: BLF-OVERSIZE-PRETO-P"
          />
        </div>

        {/* Descrição ocupando a largura toda */}
        <div className="form-field" style={{ gridColumn: "1 / -1" }}>
          <label className="form-label">Descrição</label>
          <textarea
            className="form-textarea"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Detalhes da peça, tecido, modelagem, instruções de lavagem..."
          />
        </div>

        {/* Ativo / inativo */}
        <div className="form-field" style={{ gridColumn: "1 / -1" }}>
          <label className="form-label">
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={handleChange}
              style={{ marginRight: 6 }}
            />
            Produto ativo na vitrine
          </label>
        </div>
      </div>

      <div className="form-footer">
        <button type="submit" className="btn btn-primary">
          {editingProduct ? "Salvar alterações" : "Adicionar produto"}
        </button>
      </div>
    </form>
  );
}
