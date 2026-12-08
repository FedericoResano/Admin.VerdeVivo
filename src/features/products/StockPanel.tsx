import { CircleAlert } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../../shared/api/http'
import type { AdminProduct, StockMovementReason } from '../../shared/api/types'
import { Button } from '../../shared/ui/Button'
import { Spinner } from '../../shared/ui/common'
import { SelectField, TextField } from '../../shared/ui/forms'
import { useToast } from '../../shared/ui/Toaster'
import { formatDateTime, stockReasonLabel } from '../../shared/lib/format'
import { useAdjustStock, useStockMovements } from './api'
import { StockPill } from './StockPill'
import styles from './StockPanel.module.css'

type Mode = 'Ingreso' | 'AjusteSuma' | 'AjusteResta'

export function StockPanel({ product }: { product: AdminProduct }) {
  const toast = useToast()
  const movements = useStockMovements(product.id)
  const adjust = useAdjustStock(product.id)
  const [mode, setMode] = useState<Mode>('Ingreso')
  const [quantity, setQuantity] = useState('')
  const [note, setNote] = useState('')

  const amount = Math.abs(Math.trunc(Number(quantity) || 0))
  const signed = mode === 'AjusteResta' ? -amount : amount
  const reason: StockMovementReason = mode === 'Ingreso' ? 'Ingreso' : 'Ajuste'
  const apiError = adjust.error instanceof ApiError ? adjust.error : null

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    adjust.mutate(
      { quantity: signed, reason, note },
      {
        onSuccess: (m) => {
          toast.success(`Stock actualizado: ${m.stockAfter} unidades.`)
          setQuantity('')
          setNote('')
          adjust.reset()
        },
      },
    )
  }

  return (
    <section className="card">
      <h2 className="card-title">
        Stock
        <span className={styles.current}>
          <strong>{product.stock}</strong> <StockPill stock={product.stock} />
        </span>
      </h2>

      <form className={styles.form} onSubmit={onSubmit} noValidate>
        <SelectField label="Movimiento" value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
          <option value="Ingreso">Ingreso de mercadería (+)</option>
          <option value="AjusteSuma">Ajuste: sumar (+)</option>
          <option value="AjusteResta">Ajuste: restar (−)</option>
        </SelectField>
        <TextField label="Cantidad" type="number" min={1} max={10000} value={quantity} onChange={(e) => setQuantity(e.target.value)} error={apiError?.field('quantity')} />
        <TextField
          className={styles.note}
          label={reason === 'Ajuste' ? 'Motivo' : 'Nota (opcional)'}
          placeholder={reason === 'Ajuste' ? 'Conteo, rotura, planta que no sobrevivió…' : 'Proveedor, remito…'}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          error={apiError?.field('note')}
          maxLength={200}
        />
        <Button type="submit" disabled={adjust.isPending || amount === 0} className={styles.submit}>
          {adjust.isPending ? 'Guardando…' : amount ? `Registrar ${signed > 0 ? '+' : '−'}${amount}` : 'Registrar'}
        </Button>
      </form>

      {apiError && !Object.keys(apiError.fieldErrors).length && (
        <div className="alert" role="alert" style={{ marginTop: 12 }}>
          <CircleAlert size={18} />
          <div className="alert-body">{apiError.message}</div>
        </div>
      )}

      <h3 className={styles.historyTitle}>Últimos movimientos</h3>
      {movements.isPending ? (
        <Spinner />
      ) : movements.data?.length ? (
        <div className={styles.history}>
          <table className="table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Motivo</th>
                <th className="num">Cant.</th>
                <th className="num">Queda</th>
              </tr>
            </thead>
            <tbody>
              {movements.data.map((m) => (
                <tr key={m.id}>
                  <td>
                    {formatDateTime(m.createdAt)}
                    <span className="sub">{m.createdBy ?? 'Tienda'}</span>
                  </td>
                  <td>
                    {stockReasonLabel[m.reason]}
                    {m.reference ? (
                      <Link to={`/pedidos/${m.reference}`} className="sub">
                        {m.reference}
                      </Link>
                    ) : (
                      m.note && <span className="sub">{m.note}</span>
                    )}
                  </td>
                  <td className={`num ${m.quantity > 0 ? 'qty-plus' : 'qty-minus'}`}>{m.quantity > 0 ? `+${m.quantity}` : `−${-m.quantity}`}</td>
                  <td className="num">{m.stockAfter}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="muted">Todavía no hay movimientos.</p>
      )}
    </section>
  )
}
