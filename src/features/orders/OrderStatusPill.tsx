import type { OrderStatus } from '../../shared/api/types'
import { orderStatusLabel } from '../../shared/lib/format'

const tone: Record<OrderStatus, string> = {
  PendienteDePago: 'terracotta',
  Pagado: 'green',
  Enviado: 'green',
  Entregado: 'muted',
  Cancelado: 'red',
}

export function OrderStatusPill({ status }: { status: OrderStatus }) {
  return <span className={`pill ${tone[status]}`}>{orderStatusLabel[status]}</span>
}
