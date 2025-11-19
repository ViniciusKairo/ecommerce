// src/components/ProductList.jsx
export default function ProductList({
  products,
  onEdit,
  onDelete,
  onDecreaseStock,
}) {
  const formatPrice = (value) => {
    if (typeof value !== "number") return "-";
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  return (
    <div>
      {products.length === 0 ? (
        <p style={{ fontSize: 13, color: "var(--text-soft)" }}>
          Nenhum produto cadastrado ainda. Adicione o primeiro ao lado do
          formulário.
        </p>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Produto</th>
                <th>Categoria</th>
                <th>Preço</th>
                <th>Estoque (Redis)</th>
                <th style={{ width: 180 }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const lowStock = typeof p.stock === "number" && p.stock <= 5;

                return (
                  <tr key={p._id}>
                    <td>
                      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                        <span style={{ fontWeight: 500 }}>{p.name}</span>
                        {p.description && (
                          <span
                            style={{
                              fontSize: 11,
                              color: "var(--text-soft)",
                              maxWidth: 260,
                              whiteSpace: "nowrap",
                              textOverflow: "ellipsis",
                              overflow: "hidden",
                            }}
                            title={p.description}
                          >
                            {p.description}
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ fontSize: 12, color: "var(--text-soft)" }}>
                      {p.category || "—"}
                    </td>
                    <td>{formatPrice(p.price)}</td>
                    <td>
                      <span
                        className={
                          "badge-stock-ok" + (lowStock ? " badge-stock-low" : "")
                        }
                      >
                        {p.stock ?? 0} un.
                        {lowStock && <span> · Estoque baixo</span>}
                      </span>
                    </td>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          gap: 6,
                          alignItems: "center",
                          flexWrap: "wrap",
                        }}
                      >
                        <button
                          className="btn btn-ghost btn-icon-only"
                          title="Editar"
                          onClick={() => onEdit(p)}
                        >
                          ✏️
                        </button>
                        <button
                          className="btn btn-danger btn-icon-only"
                          title="Excluir"
                          onClick={() => onDelete(p._id)}
                        >
                          🗑️
                        </button>
                        <button
                          className="btn btn-warning btn-icon-only"
                          title="Diminuir estoque em 1"
                          onClick={() => onDecreaseStock(p._id)}
                        >
                          −1
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
