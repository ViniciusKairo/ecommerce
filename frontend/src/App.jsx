// src/App.jsx
import { useEffect, useRef, useState } from "react";
import api from "./api";
import ProductForm from "./components/ProductForm";
import ProductList from "./components/ProductList";

function App() {
  // Qual painel está ativo? "cadastro" ou "estoque"
  const [activePanel, setActivePanel] = useState("cadastro");

  // Visão rápida (30s) – usa /products (sessão no Redis)
  const [productsQuick, setProductsQuick] = useState([]);
  const [loadingQuick, setLoadingQuick] = useState(false);

  // Consulta de estoque – usa /products/no-cache (Mongo direto)
  const [productsStock, setProductsStock] = useState([]);
  const [loadingStock, setLoadingStock] = useState(false);

  // Filtros da tela de estoque
  const [stockFilters, setStockFilters] = useState({
    name: "",
    category: "",
    size: "",
    color: "",
    gender: "",
    sku: "",
    isActive: ""
  });

  const [editingProduct, setEditingProduct] = useState(null);

  // Timer para limpar visão rápida depois de 30s
  const clearQuickTimerRef = useRef(null);

  // ------- Buscar produtos (visão rápida / sessão) -------
  async function fetchQuickProducts() {
    setLoadingQuick(true);
    try {
      const res = await api.get("/products");
      setProductsQuick(res.data);

      // Limpa o painel da sessão depois de 30s
      if (clearQuickTimerRef.current) {
        clearTimeout(clearQuickTimerRef.current);
      }
      clearQuickTimerRef.current = setTimeout(() => {
        setProductsQuick([]);
      }, 30000);
    } catch (err) {
      console.error("Erro ao buscar produtos (rápido):", err);
    } finally {
      setLoadingQuick(false);
    }
  }

  // ------- Buscar estoque completo (sem cache) -------
  async function fetchStockProducts(filtersOverride) {
    setLoadingStock(true);

    const filters = filtersOverride ?? stockFilters;

    // Monta query string só com campos preenchidos
    const paramsObj = {};
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== "" && value != null) {
        paramsObj[key] = value;
      }
    });

    const query = new URLSearchParams(paramsObj).toString();
    const url = query ? `/products/no-cache?${query}` : "/products/no-cache";

    try {
      const res = await api.get(url);
      setProductsStock(res.data);
    } catch (err) {
      console.error("Erro ao consultar estoque:", err);
    } finally {
      setLoadingStock(false);
    }
  }

  // Handler para alterar filtros e já buscar
  function handleStockFilterChange(field, value) {
    const next = { ...stockFilters, [field]: value };
    setStockFilters(next);
    fetchStockProducts(next);
  }

  // Carrega as duas visões ao iniciar
  useEffect(() => {
    fetchQuickProducts();
    fetchStockProducts();

    return () => {
      if (clearQuickTimerRef.current) {
        clearTimeout(clearQuickTimerRef.current);
      }
    };
  }, []);

  // ------- Salvar (criar/editar) -------
  async function handleSave(productData) {
    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, productData);
      } else {
        await api.post("/products", productData);
      }
      setEditingProduct(null);
      await fetchQuickProducts();
      await fetchStockProducts();
    } catch (err) {
      console.error("Erro ao salvar produto:", err);
      alert("Erro ao salvar produto. Verifique o console.");
    }
  }

  // ------- Excluir -------
  async function handleDelete(id) {
    if (!window.confirm("Tem certeza que deseja excluir este produto?")) return;
    try {
      await api.delete(`/products/${id}`);
      await fetchQuickProducts();
      await fetchStockProducts();
    } catch (err) {
      console.error("Erro ao excluir produto:", err);
    }
  }

  // ------- Diminuir estoque -------
  async function handleDecreaseStock(id) {
    try {
      await api.post(`/products/${id}/decrease-stock`, { amount: 1 });
      await fetchQuickProducts();
      await fetchStockProducts();
    } catch (err) {
      console.error("Erro ao diminuir estoque:", err);
    }
  }

  return (
    <div className="app-root">
      <div className="app-shell">
        {/* Sidebar */}
        <aside className="app-sidebar">
          <div className="app-sidebar-logo">
            <div className="app-logo-mark">EV</div>
            <div className="app-logo-text">
              <span>ECOMMERCE ADMIN</span>
              <span>Roupas · MongoDB + Redis</span>
            </div>
          </div>

          <div className="app-stack-tag">
            <span className="app-stack-tag-dot" />
            <span>MongoDB (dados) · Redis (cache + estoque)</span>
          </div>

          <div className="app-nav">
            <div
              className={
                "app-nav-button" +
                (activePanel === "cadastro" ? " app-nav-button--active" : "")
              }
              onClick={() => setActivePanel("cadastro")}
            >
              <span>📦 Cadastro & movimentação</span>
              <span className="badge-pill success">Visão rápida (30s)</span>
            </div>

            <div
              className={
                "app-nav-button" +
                (activePanel === "estoque" ? " app-nav-button--active" : "")
              }
              onClick={() => setActivePanel("estoque")}
            >
              <span>📊 Consulta de estoque</span>
              <span className="badge-pill success">MongoDB direto</span>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="app-main">
          <header className="app-header">
            <div>
              <h1>Painel Administrativo - E-commerce de Roupas</h1>
              <p>
                Administração de produtos de moda utilizando{" "}
                <strong>MongoDB</strong> como banco principal e{" "}
                <strong>Redis</strong> para cache e controle de estoque em
                tempo real.
              </p>
            </div>
            <div className="app-header-highlight">
              {activePanel === "cadastro" ? (
                <span>⚡ Cadastro rápido · visão de sessão (30s)</span>
              ) : (
                <span>🔍 Consulta completa de estoque (MongoDB)</span>
              )}
            </div>
          </header>

          {/* Painel 1 – Cadastro & movimentação */}
          {activePanel === "cadastro" && (
            <section className="card" style={{ marginBottom: 12 }}>
              <div className="card-header">
                <div>
                  <h2>
                    {editingProduct
                      ? "Editar produto"
                      : "Cadastrar novo produto"}
                  </h2>
                  <p
                    style={{
                      fontSize: 12,
                      color: "var(--text-soft)"
                    }}
                  >
                    Esta visão é pensada para cadastro e ajustes rápidos. A
                    lista de “Produtos da sessão” abaixo é temporária e é
                    limpa automaticamente após 30 segundos.
                  </p>
                </div>
                {editingProduct && (
                  <button
                    className="btn btn-ghost"
                    onClick={() => setEditingProduct(null)}
                  >
                    Cancelar edição
                  </button>
                )}
              </div>

              <ProductForm
                onSave={handleSave}
                editingProduct={editingProduct}
              />

              <div style={{ marginTop: 18 }}>
                <div className="card-header" style={{ marginBottom: 6 }}>
                  <div>
                    <h2>Produtos da sessão (até 30s)</h2>
                    <p
                      style={{
                        fontSize: 12,
                        color: "var(--text-soft)"
                      }}
                    >
                      A listagem abaixo utiliza o cache do Redis. Após 30
                      segundos, ela é automaticamente limpa, simulando uma
                      visão de trabalho rápido.
                    </p>
                  </div>
                  <button
                    className="btn btn-ghost"
                    onClick={fetchQuickProducts}
                    disabled={loadingQuick}
                  >
                    {loadingQuick ? "Atualizando..." : "Atualizar sessão"}
                  </button>
                </div>

                <ProductList
                  products={productsQuick}
                  onEdit={setEditingProduct}
                  onDelete={handleDelete}
                  onDecreaseStock={handleDecreaseStock}
                />
              </div>
            </section>
          )}

          {/* Painel 2 – Consulta de estoque */}
          {activePanel === "estoque" && (
            <section className="card">
              <div className="card-header">
                <div>
                  <h2>Consulta de estoque (visão completa)</h2>
                  <p
                    style={{
                      fontSize: 12,
                      color: "var(--text-soft)"
                    }}
                  >
                    Aqui os dados vêm diretamente do MongoDB, sem passar pelo
                    cache. Utilize os filtros abaixo para localizar produtos
                    específicos.
                  </p>
                </div>
              </div>

              {/* Filtros */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                  gap: "10px",
                  marginBottom: "18px"
                }}
              >
                <input
                  type="text"
                  className="form-input"
                  placeholder="Buscar por nome"
                  value={stockFilters.name}
                  onChange={(e) =>
                    handleStockFilterChange("name", e.target.value)
                  }
                />

                <select
                  className="form-input"
                  value={stockFilters.category}
                  onChange={(e) =>
                    handleStockFilterChange("category", e.target.value)
                  }
                >
                  <option value="">Categoria</option>
                  <option value="Blusa feminina">Blusa feminina</option>
                  <option value="Blusa masculina">Blusa masculina</option>
                  <option value="Camiseta feminina">Camiseta feminina</option>
                  <option value="Camiseta masculina">Camiseta masculina</option>
                  <option value="Calça feminina">Calça feminina</option>
                  <option value="Calça masculina">Calça masculina</option>
                  <option value="Vestido">Vestido</option>
                  <option value="Jaqueta">Jaqueta</option>
                  <option value="Shorts">Shorts</option>
                  <option value="Acessórios">Acessórios</option>
                  <option value="Outros">Outros</option>
                </select>

                <select
                  className="form-input"
                  value={stockFilters.size}
                  onChange={(e) =>
                    handleStockFilterChange("size", e.target.value)
                  }
                >
                  <option value="">Tamanho</option>
                  <option value="PP">PP</option>
                  <option value="P">P</option>
                  <option value="M">M</option>
                  <option value="G">G</option>
                  <option value="GG">GG</option>
                  <option value="XG">XG</option>
                  <option value="34">34</option>
                  <option value="36">36</option>
                  <option value="38">38</option>
                  <option value="40">40</option>
                  <option value="42">42</option>
                  <option value="44">44</option>
                  <option value="Único">Único</option>
                </select>

                <input
                  type="text"
                  className="form-input"
                  placeholder="Cor"
                  value={stockFilters.color}
                  onChange={(e) =>
                    handleStockFilterChange("color", e.target.value)
                  }
                />

                <select
                  className="form-input"
                  value={stockFilters.gender}
                  onChange={(e) =>
                    handleStockFilterChange("gender", e.target.value)
                  }
                >
                  <option value="">Gênero</option>
                  <option value="Feminino">Feminino</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Unissex">Unissex</option>
                </select>

                <input
                  type="text"
                  className="form-input"
                  placeholder="SKU / Código interno"
                  value={stockFilters.sku}
                  onChange={(e) =>
                    handleStockFilterChange("sku", e.target.value)
                  }
                />

                <select
                  className="form-input"
                  value={stockFilters.isActive}
                  onChange={(e) =>
                    handleStockFilterChange("isActive", e.target.value)
                  }
                >
                  <option value="">Status</option>
                  <option value="true">Ativo</option>
                  <option value="false">Inativo</option>
                </select>
              </div>

              <ProductList
                products={productsStock}
                // Editar a partir do estoque já abre o painel de cadastro
                onEdit={(p) => {
                  setEditingProduct(p);
                  setActivePanel("cadastro");
                }}
                onDelete={handleDelete}
                onDecreaseStock={handleDecreaseStock}
              />
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
