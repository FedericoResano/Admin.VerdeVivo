import { ArrowLeft, CircleAlert, ExternalLink, RefreshCw, Save } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { storeUrl } from '../../layout/AdminLayout'
import { ApiError } from '../../shared/api/http'
import type { AdminProduct, Lookups, ProductType } from '../../shared/api/types'
import { Button } from '../../shared/ui/Button'
import { Spinner } from '../../shared/ui/common'
import { CheckField, MoneyField, SelectField, TextAreaField, TextField } from '../../shared/ui/forms'
import { groupBy } from '../../shared/lib/group'
import { useToast } from '../../shared/ui/Toaster'
import { useLookups, useProduct, useSaveProduct } from './api'
import { ImagesPanel } from './ImagesPanel'
import { StockPanel } from './StockPanel'
import styles from './ProductEditPage.module.css'

export function ProductEditPage() {
  const params = useParams()
  const id = params.id ? Number(params.id) : undefined
  const product = useProduct(id)
  const lookups = useLookups()

  if ((id !== undefined && product.isPending) || lookups.isPending) return <Spinner />

  const error = product.error ?? lookups.error
  if (error) {
    return (
      <div className="alert" role="alert">
        <CircleAlert size={18} />
        <div className="alert-body">{error instanceof ApiError && error.status === 404 ? 'El producto no existe.' : error.message}</div>
      </div>
    )
  }

  // key: al guardar cambia la versión y el formulario se reinicia con los datos del servidor.
  return <ProductEditor key={product.data?.version ?? 'nuevo'} product={product.data} lookups={lookups.data!} />
}

interface FormState {
  name: string
  shortDescription: string
  description: string
  type: ProductType
  categoryId: string
  careGuideId: string
  price: string
  compareAtPrice: string
  badge: string
  isFeatured: boolean
  isActive: boolean
  initialStock: string
}

function toForm(p: AdminProduct | undefined): FormState {
  return {
    name: p?.name ?? '',
    shortDescription: p?.shortDescription ?? '',
    description: p?.description ?? '',
    type: p?.type ?? 'Planta',
    categoryId: p ? String(p.categoryId) : '',
    careGuideId: p?.careGuideId ? String(p.careGuideId) : '',
    price: p ? String(p.price) : '',
    compareAtPrice: p?.compareAtPrice ? String(p.compareAtPrice) : '',
    badge: p?.badge ?? '',
    isFeatured: p?.isFeatured ?? false,
    isActive: p?.isActive ?? false,
    initialStock: '0',
  }
}

/** "24.900" o "24900" → 24900. Vacío → null. */
function parseMoney(value: string) {
  const digits = value.replace(/[^\d]/g, '')
  return digits ? Number(digits) : null
}

function ProductEditor({ product, lookups }: { product?: AdminProduct; lookups: Lookups }) {
  const isNew = product === undefined
  const navigate = useNavigate()
  const toast = useToast()
  const save = useSaveProduct(product?.id)
  const [form, setForm] = useState(() => toForm(product))
  const [dirty, setDirty] = useState(false)

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    setDirty(true)
  }

  const apiError = save.error instanceof ApiError ? save.error : null
  const fieldError = (name: string) => apiError?.field(name)
  const conflict = apiError?.status === 409

  const price = parseMoney(form.price)
  const before = parseMoney(form.compareAtPrice)
  const discount = price && before && before > price ? Math.round((1 - price / before) * 100) : null
  const hasImages = (product?.images.length ?? 0) > 0

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    save.mutate(
      {
        name: form.name,
        shortDescription: form.shortDescription,
        description: form.description,
        type: form.type,
        categoryId: Number(form.categoryId) || 0,
        careGuideId: form.type === 'Planta' && form.careGuideId ? Number(form.careGuideId) : null,
        price: price ?? 0,
        compareAtPrice: before,
        badge: form.badge.trim() || null,
        isFeatured: form.isFeatured,
        isActive: form.isActive,
        initialStock: isNew ? Number(form.initialStock) || 0 : undefined,
        version: product?.version,
      },
      {
        onSuccess: (saved) => {
          if (isNew) {
            toast.success('Producto creado. Subí las fotos para poder publicarlo.')
            navigate(`/productos/${saved.id}`, { replace: true })
          } else {
            toast.success('Cambios guardados.')
          }
        },
      },
    )
  }

  const categoryGroups = groupBy(lookups.categories, (c) => c.group ?? 'Otras')

  return (
    <>
      <title>{`${isNew ? 'Nuevo producto' : product.name} · Verde Vivo Admin`}</title>
      <Link to="/productos" className="back-link">
        <ArrowLeft size={16} /> Productos
      </Link>
      <header className="page-head">
        <div>
          <h1>{isNew ? 'Nuevo producto' : product.name}</h1>
          {!isNew && (
            <p>
              {product.isActive ? <span className="pill green">Publicado</span> : <span className="pill muted">Borrador</span>} &nbsp;/producto/{product.slug}
            </p>
          )}
        </div>
        {!isNew && product.isActive && (
          <div className="page-head-actions">
            <a href={`${storeUrl}/producto/${product.slug}`} target="_blank" rel="noreferrer" className={styles.storeLink}>
              Ver en la tienda <ExternalLink size={15} />
            </a>
          </div>
        )}
      </header>

      <div className={isNew ? styles.single : styles.layout}>
        <form onSubmit={onSubmit} noValidate className={styles.form}>
          {apiError && (
            <div className="alert" role="alert">
              <CircleAlert size={18} />
              <div className="alert-body">
                {conflict ? apiError.message : apiError.status === 400 ? 'Revisá los campos marcados.' : apiError.message}
              </div>
              {conflict && (
                <Button variant="outline" size="sm" icon={<RefreshCw size={15} />} onClick={() => window.location.reload()}>
                  Recargar
                </Button>
              )}
            </div>
          )}

          <section className="card">
            <h2 className="card-title">Datos del producto</h2>
            <div className="form-grid">
              <TextField className="span-2" label="Nombre" value={form.name} onChange={(e) => set('name', e.target.value)} error={fieldError('name')} maxLength={120} required />
              <TextField
                className="span-2"
                label="Bajada"
                hint="Una línea corta que se ve debajo del nombre (ej.: «Cerámica artesanal»)."
                value={form.shortDescription}
                onChange={(e) => set('shortDescription', e.target.value)}
                error={fieldError('shortDescription')}
                maxLength={160}
              />
              <TextAreaField className="span-2" label="Descripción" rows={5} value={form.description} onChange={(e) => set('description', e.target.value)} error={fieldError('description')} maxLength={4000} />
              <SelectField label="Tipo" value={form.type} onChange={(e) => set('type', e.target.value as ProductType)} error={fieldError('type')}>
                <option value="Planta">Planta</option>
                <option value="Maceta">Maceta</option>
                <option value="Accesorio">Accesorio</option>
              </SelectField>
              <SelectField label="Categoría" value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)} error={fieldError('categoryId')}>
                <option value="">Elegí una categoría</option>
                {categoryGroups.map(([group, categories]) => (
                  <optgroup key={group} label={group}>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </SelectField>
              {form.type === 'Planta' && (
                <SelectField
                  label="Guía de cuidados"
                  hint="La ficha muestra la guía completa de la especie."
                  value={form.careGuideId}
                  onChange={(e) => set('careGuideId', e.target.value)}
                  error={fieldError('careGuideId')}
                >
                  <option value="">Sin guía</option>
                  {lookups.careGuides.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name} ({g.group})
                    </option>
                  ))}
                </SelectField>
              )}
              <TextField label="Etiqueta" hint="Opcional: «Nuevo», «Más vendido»…" value={form.badge} onChange={(e) => set('badge', e.target.value)} error={fieldError('badge')} maxLength={30} />
            </div>
          </section>

          <section className="card">
            <h2 className="card-title">
              Precio {discount !== null && <span className="pill terracotta">Oferta −{discount}%</span>}
            </h2>
            <div className="form-grid">
              <MoneyField label="Precio de venta" value={form.price} onChange={(e) => set('price', e.target.value)} error={fieldError('price')} placeholder="24900" />
              <MoneyField
                label="Precio anterior"
                hint="Opcional. Si es mayor al de venta, la tienda lo muestra tachado y el producto entra en Ofertas."
                value={form.compareAtPrice}
                onChange={(e) => set('compareAtPrice', e.target.value)}
                error={fieldError('compareAtPrice')}
              />
            </div>
          </section>

          <section className="card">
            <h2 className="card-title">Publicación</h2>
            <div className={styles.checks}>
              <CheckField
                label="Publicado"
                description={
                  isNew
                    ? 'El producto se crea como borrador: primero guardalo y subí al menos una foto.'
                    : hasImages
                      ? 'Visible en la tienda y disponible para comprar.'
                      : 'Necesita al menos una foto para publicarse.'
                }
                checked={form.isActive}
                disabled={isNew || (!hasImages && !form.isActive)}
                onChange={(e) => set('isActive', e.target.checked)}
              />
              <CheckField label="Destacado" description="Aparece en «Destacados» del inicio." checked={form.isFeatured} onChange={(e) => set('isFeatured', e.target.checked)} />
            </div>
            {isNew && (
              <div className="form-grid" style={{ marginTop: 18 }}>
                <TextField
                  label="Stock inicial"
                  type="number"
                  min={0}
                  max={10000}
                  value={form.initialStock}
                  onChange={(e) => set('initialStock', e.target.value)}
                  error={fieldError('initialStock')}
                  hint="Queda registrado como ingreso de mercadería."
                />
              </div>
            )}
          </section>

          <div className={styles.actions}>
            {dirty && !isNew && <span className="muted">Hay cambios sin guardar</span>}
            <Button type="submit" size="lg" icon={<Save size={18} />} disabled={save.isPending || (!isNew && !dirty)}>
              {save.isPending ? 'Guardando…' : isNew ? 'Crear producto' : 'Guardar cambios'}
            </Button>
          </div>
        </form>

        {!isNew && (
          <aside className={styles.side}>
            <ImagesPanel product={product} />
            <StockPanel product={product} />
          </aside>
        )}
      </div>
    </>
  )
}
