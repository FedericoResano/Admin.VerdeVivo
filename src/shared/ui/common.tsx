import { ChevronRight, LoaderCircle, Minus, Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { assetUrl } from '../api/http'
import { formatPrice } from '../lib/format'
import styles from './common.module.css'

export function Price({ price, compareAtPrice, size = 'md' }: { price: number; compareAtPrice?: number | null; size?: 'sm' | 'md' | 'lg' }) {
  const onSale = !!compareAtPrice && compareAtPrice > price
  return (
    <span className={`${styles.price} ${styles[`price_${size}`]}`}>
      {onSale && (
        <s className={styles.compare}>
          <span className="visually-hidden">Antes </span>
          {formatPrice(compareAtPrice)}
        </s>
      )}
      <span className={onSale ? styles.sale : undefined}>
        {onSale && <span className="visually-hidden">Ahora </span>}
        {formatPrice(price)}
      </span>
    </span>
  )
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 20,
  disabled,
  label = 'Cantidad',
}: {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  disabled?: boolean
  label?: string
}) {
  return (
    <div className={styles.stepper} role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={disabled || value <= min} aria-label="Restar uno">
        <Minus size={16} />
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={disabled || value >= max} aria-label="Sumar uno">
        <Plus size={16} />
      </button>
    </div>
  )
}

export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Ruta de navegación" className={styles.breadcrumb}>
      <ol>
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`}>
            {item.to ? <Link to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
            {index < items.length - 1 && <ChevronRight size={14} aria-hidden />}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** Imagen de producto sobre el fondo cálido de la marca. */
export function ProductImage({ src, alt, className, eager }: { src: string; alt: string; className?: string; eager?: boolean }) {
  return (
    <div className={`${styles.imageFrame} ${className ?? ''}`}>
      <img src={assetUrl(src)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </div>
  )
}

export function Badge({ children, tone = 'beige' }: { children: ReactNode; tone?: 'beige' | 'green' | 'terracotta' | 'leaf' }) {
  return <span className={`${styles.badge} ${styles[`badge_${tone}`]}`}>{children}</span>
}

export function Spinner({ label = 'Cargando…' }: { label?: string }) {
  return (
    <div className={styles.spinner} role="status">
      <LoaderCircle size={28} />
      <span>{label}</span>
    </div>
  )
}

export function EmptyState({ icon, title, children, action }: { icon?: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className={styles.empty}>
      {icon && <div className={styles.emptyIcon}>{icon}</div>}
      <h2>{title}</h2>
      {children && <p className="muted">{children}</p>}
      {action}
    </div>
  )
}
