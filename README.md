# Verde Vivo · Admin

Panel de administración de la tienda Verde Vivo: productos, precios, fotos, stock, pedidos y cuentas de administrador.
Usa la API de [VerdeVivo_Api](https://github.com/FedericoResano/VerdeVivo_Api) (rutas `/api/admin/*`). La tienda está en [Web.VerdeVivo](https://github.com/FedericoResano/Web.VerdeVivo).

**Stack:** React 19 · Vite · TypeScript · React Router · TanStack Query · CSS Modules · lucide-react

## Cómo correrlo

Requisitos: Node 22+ y la API corriendo en http://localhost:5080, con un admin creado (ver el README de la API).

```powershell
npm install
```

```powershell
npm run dev
```

- Abre en http://localhost:5174.
- Vite redirige `/api` y `/images` a la API, así la cookie de sesión funciona sin configurar CORS. Para otra dirección usá `VITE_API_PROXY`.
- `VITE_STORE_URL`: dirección de la tienda, para los links "Ver tienda" (por defecto http://localhost:5173).
- `VITE_API_URL`: para un build que llame a la API por URL absoluta (por ejemplo, `https://api.tudominio.com.ar`).

Otros scripts: `npm run build`, `npm run typecheck`, `npm run preview`.

## Pantallas

| Ruta | Pantalla |
|---|---|
| `/login` | Ingreso (solo cuentas creadas por otro admin) |
| `/productos` | Listado con búsqueda, categoría y estado (publicados, borradores, stock bajo, sin stock) |
| `/productos/nuevo` | Alta: nace como borrador, con stock inicial opcional |
| `/productos/:id` | Edición, fotos (subir, ordenar, principal, borrar) y stock (ingresos, ajustes, historial) |
| `/pedidos` | Listado con búsqueda y filtro por estado |
| `/pedidos/:numero` | Detalle y cambio de estado; cancelar devuelve el stock |
| `/usuarios` | Cuentas admin: alta, desactivar y reactivar |

## Seguridad

- La sesión es una cookie `HttpOnly` + `SameSite=Strict` que emite la API: el JavaScript del panel no la ve.
- Cada pedido que modifica datos lleva el encabezado `X-VerdeVivo-Admin`, que la API exige como defensa anti-CSRF.
- Si la sesión vence (401), el panel limpia la caché y vuelve al login, recordando a qué pantalla volver.
- La validación real está en la API; el panel solo ayuda (por ejemplo, revisa tipo y tamaño de las fotos antes de subirlas).

## Estructura

```
src/
├─ app/        Router (rutas lazy), QueryClient y providers
├─ auth/       Login y sesión (useSession, useLogin, useLogout)
├─ layout/     Barra lateral y páginas de error
├─ features/
│  ├─ products/  Listado, formulario, fotos (ImagesPanel) y stock (StockPanel)
│  ├─ orders/    Listado y detalle de pedidos
│  └─ users/     Cuentas de administrador
├─ shared/     Cliente HTTP, tipos de la API, formularios y UI base
└─ styles/     Tokens de la paleta (los mismos de la tienda) y estilos del panel
```

## Deploy

Es una app estática: se puede publicar en Azure Static Web Apps en su propio dominio (por ejemplo `admin.tudominio.com.ar`). Hay que agregar ese origen a `Cors:AllowedOrigins` en la API y servir ambos con HTTPS.
