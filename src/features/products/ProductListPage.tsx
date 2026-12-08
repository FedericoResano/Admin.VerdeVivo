import { CircleAlert, PackagePlus, Search, Star } from 'lucide-react'
import { useDeferredValue, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import type { AdminProductStatus } from '../../shared/api/types'
import { Button, ButtonLink } from '../../shared/ui/Button'
import { assetUrl } from '../../shared/api/http'
import { Spinner } from '../../shared/ui/common'
import { formatPrice, pluralize, productTypeLabel } from '../../shared/lib/format'
import { groupBy } from '../../shared/lib/group'
import { useLookups, useProducts } from './api'
import { StockPill } from './StockPill'

const statuses: { value: AdminProductStatus; label: string }[] = [
  { value: 'Todos', label: 'Todos' },
  { value: 'Activos', label: 'Publicados' },
  { value: 'Inactivos', label: 'Borradores' },
  { value: 'StockBajo', label: 'Stock bajo' },
  { value: 'SinStock', label: 'Sin stock' },
]

export function ProductListPage() {
  const [params, setParams] = useSearchParams()
  const status = (params.get('estado') as AdminProductStatus | null) ?? 'Todos'
  const categoryId = params.get('categoria') ? Number(params.get('categoria')) : undefined
  const page = Number(params.get('pagina') ?? 1)

  // El texto se escribe libre y se manda a la URL (y a la API) un instante después.
  const [search, setSearch] = useState(params.get('q') ?? '')
  const deferredSearch = useDeferredValue(search)

  const update = (changes: Record<string, string | undefined>) => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value)
          else next.delete(key)
        }
        if (!('pagina' in changes)) next.delete('pagina')
        return next
      },
      { replace: true },
    )
  }

  useEffect(() => {
    if ((params.get('q') ?? '') !== deferredSearch.trim()) update({ q: deferredSearch.trim() || undefined })
  }, [deferredSearch]) // eslint-disable-line react-hooks/exhaustive-deps

  const lookups = useLookups()
  const products = useProducts({ search: params.get('q') ?? undefined, categoryId, status, page })
  const data = products.data

  const groups = groupBy(lookups.data?.categories ?? [], (c) => c.group ?? 'Otras')

  return (
    <>
      <title>Productos · Verde Vivo Admin</title>
      <header className="page-head">
        <div>
          <h1>Productos</h1>
          <p>{data ? pluralize(data.totalCount, 'producto') : 'Catálogo de la tienda'}</p>
        </div>
        <ButtonLink to="/productos/nuevo" icon={<PackagePlus size={18} />}>
          Nuevo producto
        </ButtonLink>
      </header>

      <div className="filters">
        <div className="search-box">
          <Search size={17} />
          <input type="search" placeholder="Buscar por nombre o categoría" aria-label="Buscar productos" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select aria-label="Categoría" value={categoryId ?? ''} onChange={(e) => update({ categoria: e.target.value || undefined })}>
          <option value="">Todas las categorías</option>
          {groups.map(([group, categories]) => (
            <optgroup key={group} label={group}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <div className="chips" role="group" aria-label="Estado">
          {statuses.map((s) => (
            <button key={s.value} type="button" className="chip" aria-pressed={status === s.value} onClick={() => update({ estado: s.value === 'Todos' ? undefined : s.value })}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {products.isError && (
        <div className="alert" role="alert">
          <CircleAlert size={18} />
          <div className="alert-body">{products.error.message}</div>
        </div>
      )}

      {products.isPending ? (
        <Spinner />
      ) : (
        data && (
          <>
            <div className="table-wrap" style={{ opacity: products.isPlaceholderData ? 0.6 : 1 }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Categoría</th>
                    <th className="num">Precio</th>
                    <th className="num">Stock</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.length === 0 && (
                    <tr className="empty-row">
                      <td colSpan={5}>No hay productos con estos filtros.</td>
                    </tr>
                  )}
                  {data.items.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="cell-product">
                          <div className="thumb">{p.imageUrl && <img src={assetUrl(p.imageUrl)} alt="" loading="lazy" />}</div>
                          <div>
                            <Link to={`/productos/${p.id}`} className="row-link">
                              {p.name}
                            </Link>
                            {p.isFeatured && <Star size={13} fill="currentColor" aria-label="Destacado" style={{ marginLeft: 6, color: 'var(--color-secondary)', verticalAlign: -1 }} />}
                            <span className="sub">{p.slug}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        {p.categoryName}
                        <span className="sub">{productTypeLabel[p.type]}</span>
                      </td>
                      <td className="num">
                        {p.compareAtPrice && <span className="price-before">{formatPrice(p.compareAtPrice)}</span>}
                        {formatPrice(p.price)}
                      </td>
                      <td className="num">
                        <StockPill stock={p.stock} />
                      </td>
                      <td>{p.isActive ? <span className="pill green">Publicado</span> : <span className="pill muted">Borrador</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {data.totalPages > 1 && (
              <div className="pagination">
                <span>
                  Página {data.page} de {data.totalPages}
                </span>
                <div>
                  <Button variant="outline" size="sm" disabled={data.page <= 1} onClick={() => update({ pagina: String(data.page - 1) })}>
                    Anterior
                  </Button>
                  <Button variant="outline" size="sm" disabled={data.page >= data.totalPages} onClick={() => update({ pagina: String(data.page + 1) })}>
                    Siguiente
                  </Button>
                </div>
              </div>
            )}
          </>
        )
      )}
    </>
  )
}
