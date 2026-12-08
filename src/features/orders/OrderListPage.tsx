import { CircleAlert, Search } from 'lucide-react'
import { useDeferredValue, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import type { OrderStatus } from '../../shared/api/types'
import { Button } from '../../shared/ui/Button'
import { Spinner } from '../../shared/ui/common'
import { formatDateTime, formatPrice, orderStatusLabel, pluralize } from '../../shared/lib/format'
import { useOrders } from './api'
import { OrderStatusPill } from './OrderStatusPill'

const statuses: (OrderStatus | undefined)[] = [undefined, 'PendienteDePago', 'Pagado', 'Enviado', 'Entregado', 'Cancelado']

export function OrderListPage() {
  const [params, setParams] = useSearchParams()
  const status = (params.get('estado') as OrderStatus | null) ?? undefined
  const page = Number(params.get('pagina') ?? 1)
  const [search, setSearch] = useState(params.get('q') ?? '')
  const deferredSearch = useDeferredValue(search)

  const update = (changes: Record<string, string | undefined>) =>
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

  useEffect(() => {
    if ((params.get('q') ?? '') !== deferredSearch.trim()) update({ q: deferredSearch.trim() || undefined })
  }, [deferredSearch]) // eslint-disable-line react-hooks/exhaustive-deps

  const orders = useOrders({ search: params.get('q') ?? undefined, status, page })
  const data = orders.data

  return (
    <>
      <title>Pedidos · Verde Vivo Admin</title>
      <header className="page-head">
        <div>
          <h1>Pedidos</h1>
          <p>{data ? pluralize(data.totalCount, 'pedido') : 'Compras de la tienda'}</p>
        </div>
      </header>

      <div className="filters">
        <div className="search-box">
          <Search size={17} />
          <input type="search" placeholder="Número, cliente o email" aria-label="Buscar pedidos" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="chips" role="group" aria-label="Estado">
          {statuses.map((s) => (
            <button key={s ?? 'todos'} type="button" className="chip" aria-pressed={status === s} onClick={() => update({ estado: s })}>
              {s ? orderStatusLabel[s] : 'Todos'}
            </button>
          ))}
        </div>
      </div>

      {orders.isError && (
        <div className="alert" role="alert">
          <CircleAlert size={18} />
          <div className="alert-body">{orders.error.message}</div>
        </div>
      )}

      {orders.isPending ? (
        <Spinner />
      ) : (
        data && (
          <>
            <div className="table-wrap" style={{ opacity: orders.isPlaceholderData ? 0.6 : 1 }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Pedido</th>
                    <th>Fecha</th>
                    <th>Cliente</th>
                    <th className="num">Unidades</th>
                    <th className="num">Total</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.length === 0 && (
                    <tr className="empty-row">
                      <td colSpan={6}>No hay pedidos con estos filtros.</td>
                    </tr>
                  )}
                  {data.items.map((o) => (
                    <tr key={o.number}>
                      <td>
                        <Link to={`/pedidos/${o.number}`} className="row-link">
                          {o.number}
                        </Link>
                      </td>
                      <td>{formatDateTime(o.createdAt)}</td>
                      <td>
                        {o.customerName}
                        <span className="sub">{o.email}</span>
                      </td>
                      <td className="num">{o.items}</td>
                      <td className="num">{formatPrice(o.total)}</td>
                      <td>
                        <OrderStatusPill status={o.status} />
                      </td>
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
