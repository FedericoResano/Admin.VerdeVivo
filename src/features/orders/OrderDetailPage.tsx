import { ArrowLeft, CircleAlert, Mail, MapPin, Phone, StickyNote } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ApiError, assetUrl } from '../../shared/api/http'
import type { OrderStatus } from '../../shared/api/types'
import { Button } from '../../shared/ui/Button'
import { Spinner } from '../../shared/ui/common'
import { useToast } from '../../shared/ui/Toaster'
import { formatDateTime, formatPrice, orderStatusAction, orderStatusLabel } from '../../shared/lib/format'
import { useChangeOrderStatus, useOrder } from './api'
import { OrderStatusPill } from './OrderStatusPill'
import styles from './OrderDetailPage.module.css'

export function OrderDetailPage() {
  const { number = '' } = useParams()
  const order = useOrder(number)
  const change = useChangeOrderStatus(number)
  const toast = useToast()
  const [confirmCancel, setConfirmCancel] = useState(false)

  if (order.isPending) return <Spinner />
  if (order.isError) {
    return (
      <div className="alert" role="alert">
        <CircleAlert size={18} />
        <div className="alert-body">{order.error instanceof ApiError && order.error.status === 404 ? 'El pedido no existe.' : order.error.message}</div>
      </div>
    )
  }

  const o = order.data
  const forward = o.nextStatuses.filter((s) => s !== 'Cancelado')
  const canCancel = o.nextStatuses.includes('Cancelado')

  const apply = (status: OrderStatus) =>
    change.mutate(status, {
      onSuccess: () => toast.success(`Pedido ${orderStatusLabel[status].toLowerCase()}.`),
      onError: (e) => toast.error(e.message),
      onSettled: () => setConfirmCancel(false),
    })

  return (
    <>
      <title>{`Pedido ${o.number} · Verde Vivo Admin`}</title>
      <Link to="/pedidos" className="back-link">
        <ArrowLeft size={16} /> Pedidos
      </Link>
      <header className="page-head">
        <div>
          <h1>
            {o.number} <OrderStatusPill status={o.status} />
          </h1>
          <p>
            Creado el {formatDateTime(o.createdAt)}
            {o.updatedAt && ` · último cambio ${formatDateTime(o.updatedAt)}`}
          </p>
        </div>
        <div className="page-head-actions">
          {forward.map((s) => (
            <Button key={s} onClick={() => apply(s)} disabled={change.isPending}>
              {orderStatusAction[s]}
            </Button>
          ))}
          {canCancel && !confirmCancel && (
            <Button variant="outline" onClick={() => setConfirmCancel(true)} disabled={change.isPending}>
              Cancelar pedido
            </Button>
          )}
        </div>
      </header>

      {confirmCancel && (
        <div className="alert" role="alertdialog" aria-label="Confirmar cancelación">
          <CircleAlert size={18} />
          <div className="alert-body">
            <strong>¿Cancelar el pedido?</strong> Las unidades vuelven al stock y no se puede deshacer.
          </div>
          <Button size="sm" variant="secondary" onClick={() => apply('Cancelado')} disabled={change.isPending}>
            Sí, cancelar
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setConfirmCancel(false)}>
            No
          </Button>
        </div>
      )}

      <div className={styles.layout}>
        <section className="card">
          <h2 className="card-title">
            Productos <small>{o.lines.reduce((n, l) => n + l.quantity, 0)} unidades</small>
          </h2>
          <table className="table">
            <tbody>
              {o.lines.map((l) => (
                <tr key={l.productId}>
                  <td>
                    <div className="cell-product">
                      <div className="thumb">{l.imageUrl && <img src={assetUrl(l.imageUrl)} alt="" />}</div>
                      <div>
                        <Link to={`/productos/${l.productId}`} className="row-link">
                          {l.productName}
                        </Link>
                        <span className="sub">
                          {l.quantity} × {formatPrice(l.unitPrice)}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="num">{formatPrice(l.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className={styles.totals}>
            <div>
              <dt>Subtotal</dt>
              <dd>{formatPrice(o.subtotal)}</dd>
            </div>
            <div>
              <dt>Envío</dt>
              <dd>{o.shippingCost === 0 ? 'Gratis' : formatPrice(o.shippingCost)}</dd>
            </div>
            <div className={styles.total}>
              <dt>Total</dt>
              <dd>{formatPrice(o.total)}</dd>
            </div>
          </dl>
        </section>

        <aside className={styles.side}>
          <section className="card">
            <h2 className="card-title">Cliente</h2>
            <p className={styles.name}>{o.customerName}</p>
            <ul className={styles.contact}>
              <li>
                <Mail size={16} /> <a href={`mailto:${o.email}?subject=${encodeURIComponent(`Tu pedido ${o.number} en Verde Vivo`)}`}>{o.email}</a>
              </li>
              <li>
                <Phone size={16} /> <a href={`tel:${o.phone}`}>{o.phone}</a>
              </li>
            </ul>
          </section>
          <section className="card">
            <h2 className="card-title">Envío</h2>
            <p className={styles.address}>
              <MapPin size={16} />
              <span>
                {o.shipping.street}
                <br />
                {o.shipping.city}, {o.shipping.province}
                <br />
                CP {o.shipping.postalCode}
              </span>
            </p>
            {o.notes && (
              <p className={styles.address}>
                <StickyNote size={16} />
                <span>{o.notes}</span>
              </p>
            )}
          </section>
        </aside>
      </div>
    </>
  )
}
