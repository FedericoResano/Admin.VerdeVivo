import { ArrowLeft, ArrowRight, ImagePlus, Star, Trash2 } from 'lucide-react'
import { useRef, useState, type DragEvent } from 'react'
import { assetUrl } from '../../shared/api/http'
import type { AdminProduct } from '../../shared/api/types'
import { useToast } from '../../shared/ui/Toaster'
import { useImageActions, useUploadImage } from './api'
import styles from './ImagesPanel.module.css'

const MAX_IMAGES = 8
const MAX_BYTES = 5 * 1024 * 1024
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp']

export function ImagesPanel({ product }: { product: AdminProduct }) {
  const toast = useToast()
  const upload = useUploadImage(product.id)
  const { remove, reorder, refresh } = useImageActions(product.id)
  const input = useRef<HTMLInputElement>(null)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [confirmId, setConfirmId] = useState<number | null>(null)
  const [dragging, setDragging] = useState(false)

  const images = product.images
  const free = MAX_IMAGES - images.length
  const busy = progress !== null || remove.isPending || reorder.isPending

  const uploadFiles = async (list: FileList | null) => {
    if (!list?.length) return
    const files = [...list]
    const rejected = files.filter((f) => !ACCEPTED.includes(f.type) || f.size > MAX_BYTES)
    const valid = files.filter((f) => !rejected.includes(f)).slice(0, free)

    if (rejected.length) toast.error(`${rejected.map((f) => f.name).join(', ')}: solo JPG, PNG o WebP de hasta 5 MB.`)
    if (files.length - rejected.length > free) toast.error(`Solo entran ${free} fotos más (máximo ${MAX_IMAGES}).`)
    if (!valid.length) return

    // De a una: el servidor valida cada archivo y el orden de subida queda como orden de las fotos.
    setProgress({ done: 0, total: valid.length })
    let ok = 0
    for (const file of valid) {
      try {
        await upload.mutateAsync(file)
        ok++
      } catch (error) {
        toast.error(`${file.name}: ${(error as Error).message}`)
      }
      setProgress((p) => p && { ...p, done: p.done + 1 })
    }
    setProgress(null)
    refresh()
    if (ok) toast.success(ok === 1 ? 'Foto subida.' : `${ok} fotos subidas.`)
    if (input.current) input.current.value = ''
  }

  const move = (index: number, to: number) => {
    const ids = images.map((i) => i.id)
    const [moved] = ids.splice(index, 1)
    ids.splice(to, 0, moved!)
    reorder.mutate(ids, { onError: (e) => toast.error(e.message) })
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    if (!busy && free > 0) void uploadFiles(event.dataTransfer.files)
  }

  return (
    <section className="card">
      <h2 className="card-title">
        Fotos <small>{images.length} de {MAX_IMAGES}</small>
      </h2>

      {images.length > 0 && (
        <ol className={styles.grid}>
          {images.map((image, index) => (
            <li key={image.id} className={index === 0 ? `${styles.item} ${styles.main}` : styles.item}>
              <div className="thumb">
                <img src={assetUrl(image.url)} alt={image.altText} />
              </div>
              {index === 0 && (
                <span className={styles.mainTag}>
                  <Star size={11} fill="currentColor" /> Principal
                </span>
              )}
              <div className={styles.tools}>
                {confirmId === image.id ? (
                  <>
                    <button type="button" className={styles.danger} onClick={() => remove.mutate(image.id, { onError: (e) => toast.error(e.message), onSettled: () => setConfirmId(null) })} disabled={busy}>
                      Borrar
                    </button>
                    <button type="button" onClick={() => setConfirmId(null)}>No</button>
                  </>
                ) : (
                  <>
                    <button type="button" aria-label="Mover a la izquierda" disabled={busy || index === 0} onClick={() => move(index, index - 1)}>
                      <ArrowLeft size={15} />
                    </button>
                    {index > 0 && (
                      <button type="button" aria-label="Usar como principal" title="Usar como principal" disabled={busy} onClick={() => move(index, 0)}>
                        <Star size={15} />
                      </button>
                    )}
                    <button type="button" aria-label="Mover a la derecha" disabled={busy || index === images.length - 1} onClick={() => move(index, index + 1)}>
                      <ArrowRight size={15} />
                    </button>
                    <button type="button" aria-label="Borrar foto" disabled={busy || (product.isActive && images.length === 1)} title={product.isActive && images.length === 1 ? 'Es la única foto de un producto publicado' : 'Borrar'} onClick={() => setConfirmId(image.id)}>
                      <Trash2 size={15} />
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}

      {free > 0 && (
        <label
          className={`${styles.drop} ${dragging ? styles.dragging : ''}`}
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          aria-disabled={busy}
        >
          <ImagePlus size={26} />
          <strong>{progress ? `Subiendo ${progress.done + 1} de ${progress.total}…` : 'Subir fotos'}</strong>
          <span>Arrastralas acá o hacé clic. JPG, PNG o WebP, hasta 5 MB. Ideal: fondo liso y 1200 px.</span>
          <input
            ref={input}
            type="file"
            accept={ACCEPTED.join(',')}
            multiple
            disabled={busy}
            className="visually-hidden"
            onChange={(e) => void uploadFiles(e.target.files)}
          />
        </label>
      )}
    </section>
  )
}
