/** Mismo umbral que Product.LowStockThreshold en la API. */
export const LOW_STOCK = 5

export function StockPill({ stock }: { stock: number }) {
  if (stock === 0) return <span className="pill red">Sin stock</span>
  if (stock <= LOW_STOCK) return <span className="pill terracotta">{stock} · bajo</span>
  return <span className="pill muted">{stock}</span>
}
