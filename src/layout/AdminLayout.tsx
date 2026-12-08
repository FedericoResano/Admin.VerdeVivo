import { ExternalLink, LogOut, Package, ReceiptText, UsersRound } from 'lucide-react'
import { Navigate, NavLink, Outlet, ScrollRestoration, useLocation, useNavigate, useNavigation } from 'react-router'
import { useLogout, useSession } from '../auth/session'
import { ApiError } from '../shared/api/http'
import { Button } from '../shared/ui/Button'
import { Spinner } from '../shared/ui/common'
import { LogoMark } from '../shared/ui/icons'
import styles from './AdminLayout.module.css'

export const storeUrl = ((import.meta.env.VITE_STORE_URL as string | undefined) ?? 'http://localhost:5173').replace(/\/$/, '')

const nav = [
  { to: '/productos', label: 'Productos', Icon: Package },
  { to: '/pedidos', label: 'Pedidos', Icon: ReceiptText },
  { to: '/usuarios', label: 'Usuarios', Icon: UsersRound },
]

export function AdminLayout() {
  const session = useSession()
  const logout = useLogout()
  const navigate = useNavigate()
  const location = useLocation()
  const navigation = useNavigation()

  if (session.isPending) {
    return (
      <div className="full-center">
        <Spinner label="Verificando sesión…" />
      </div>
    )
  }

  if (session.isError) {
    if (session.error instanceof ApiError && session.error.status === 401) {
      const back = encodeURIComponent(location.pathname + location.search)
      return <Navigate to={`/login?volver=${back}`} replace />
    }
    return (
      <div className="full-center">
        <div className="alert" role="alert">
          <div className="alert-body">{session.error.message}</div>
        </div>
      </div>
    )
  }

  const onLogout = () => logout.mutate(undefined, { onSettled: () => navigate('/login', { replace: true }) })

  return (
    <div className={styles.shell}>
      {navigation.state === 'loading' && <div className={styles.progress} aria-hidden />}
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <LogoMark width={28} height={28} />
          <div>
            <strong>Verde Vivo</strong>
            <span>Admin</span>
          </div>
        </div>

        <nav aria-label="Secciones">
          {nav.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)}>
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.bottom}>
          <a className={styles.link} href={storeUrl} target="_blank" rel="noreferrer">
            <ExternalLink size={18} />
            Ver tienda
          </a>
          <div className={styles.user}>
            <span title={session.data.email}>{session.data.email}</span>
            <Button variant="ghost" size="sm" icon={<LogOut size={16} />} onClick={onLogout} disabled={logout.isPending} className={styles.logout}>
              Salir
            </Button>
          </div>
        </div>
      </aside>

      <main className={styles.main}>
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  )
}
