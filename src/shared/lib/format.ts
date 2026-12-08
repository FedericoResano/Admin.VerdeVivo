import type { OrderStatus, ProductType, StockMovementReason } from '../api/types'

const ars = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 })
const dateTime = new Intl.DateTimeFormat('es-AR', { dateStyle: 'short', timeStyle: 'short' })

/** $ 24.900 */
export function formatPrice(value: number) {
  return `$ ${ars.format(value)}`
}

export function formatDateTime(iso: string) {
  return dateTime.format(new Date(iso))
}

export function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}

export const orderStatusLabel: Record<OrderStatus, string> = {
  PendienteDePago: 'Pendiente de pago',
  Pagado: 'Pagado',
  Enviado: 'Enviado',
  Entregado: 'Entregado',
  Cancelado: 'Cancelado',
}

/** Texto del botón que lleva a cada estado. */
export const orderStatusAction: Record<OrderStatus, string> = {
  PendienteDePago: 'Volver a pendiente',
  Pagado: 'Marcar como pagado',
  Enviado: 'Marcar como enviado',
  Entregado: 'Marcar como entregado',
  Cancelado: 'Cancelar pedido',
}

export const stockReasonLabel: Record<StockMovementReason, string> = {
  Ingreso: 'Ingreso',
  Ajuste: 'Ajuste',
  Venta: 'Venta',
  Cancelacion: 'Cancelación',
}

export const productTypeLabel: Record<ProductType, string> = {
  Planta: 'Planta',
  Maceta: 'Maceta',
  Accesorio: 'Accesorio',
}
