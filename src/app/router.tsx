import { createBrowserRouter, Navigate } from 'react-router'
import { LoginPage } from '../auth/LoginPage'
import { AdminLayout } from '../layout/AdminLayout'
import { NotFoundPage } from '../layout/NotFoundPage'
import { setUnauthorizedHandler } from '../shared/api/http'
import { queryClient } from './queryClient'

export const router = createBrowserRouter([
  { path: '/login', Component: LoginPage },
  {
    path: '/',
    Component: AdminLayout,
    children: [
      { index: true, element: <Navigate to="/productos" replace /> },
      { path: 'productos', lazy: () => import('../features/products/ProductListPage').then((m) => ({ Component: m.ProductListPage })) },
      { path: 'productos/nuevo', lazy: () => import('../features/products/ProductEditPage').then((m) => ({ Component: m.ProductEditPage })) },
      { path: 'productos/:id', lazy: () => import('../features/products/ProductEditPage').then((m) => ({ Component: m.ProductEditPage })) },
      { path: 'pedidos', lazy: () => import('../features/orders/OrderListPage').then((m) => ({ Component: m.OrderListPage })) },
      { path: 'pedidos/:number', lazy: () => import('../features/orders/OrderDetailPage').then((m) => ({ Component: m.OrderDetailPage })) },
      { path: 'usuarios', lazy: () => import('../features/users/UsersPage').then((m) => ({ Component: m.UsersPage })) },
      { path: '*', Component: NotFoundPage },
    ],
  },
])

// Sesión vencida o cuenta desactivada: se limpia todo lo cacheado y se vuelve al login.
setUnauthorizedHandler(() => {
  if (window.location.pathname === '/login') return
  queryClient.clear()
  const back = window.location.pathname + window.location.search
  void router.navigate(`/login?volver=${encodeURIComponent(back)}`, { replace: true })
})
