import { ButtonLink } from '../shared/ui/Button'
import { EmptyState } from '../shared/ui/common'

export function NotFoundPage() {
  return (
    <EmptyState title="No encontramos esta sección" action={<ButtonLink to="/productos">Ir a productos</ButtonLink>}>
      Revisá la dirección o usá el menú de la izquierda.
    </EmptyState>
  )
}
