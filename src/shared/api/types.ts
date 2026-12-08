// Espejo de los DTOs del API admin (VerdeVivo.Application.Admin).

export type ProductType = 'Planta' | 'Maceta' | 'Accesorio'
export type AdminProductStatus = 'Todos' | 'Activos' | 'Inactivos' | 'SinStock' | 'StockBajo'
export type StockMovementReason = 'Ingreso' | 'Ajuste' | 'Venta' | 'Cancelacion'
export type OrderStatus = 'PendienteDePago' | 'Pagado' | 'Enviado' | 'Entregado' | 'Cancelado'

export interface PagedResult<T> {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface Session {
  id: string
  email: string
}

export interface Lookup {
  id: number
  name: string
  group: string | null
}

export interface Lookups {
  categories: Lookup[]
  careGuides: Lookup[]
}

export interface AdminProductListItem {
  id: number
  slug: string
  name: string
  imageUrl: string
  categoryName: string
  type: ProductType
  price: number
  compareAtPrice: number | null
  stock: number
  isActive: boolean
  isFeatured: boolean
}

export interface ProductImage {
  id: number
  url: string
  altText: string
  sortOrder: number
}

export interface AdminProduct {
  id: number
  slug: string
  name: string
  shortDescription: string
  description: string
  type: ProductType
  categoryId: number
  careGuideId: number | null
  price: number
  compareAtPrice: number | null
  badge: string | null
  isFeatured: boolean
  isActive: boolean
  stock: number
  version: string
  images: ProductImage[]
}

export interface ProductUpsert {
  name: string
  shortDescription: string
  description: string
  type: ProductType
  categoryId: number
  careGuideId: number | null
  price: number
  compareAtPrice: number | null
  badge: string | null
  isFeatured: boolean
  isActive: boolean
  initialStock?: number | null
  version?: string | null
}

export interface StockMovement {
  id: number
  createdAt: string
  quantity: number
  reason: StockMovementReason
  note: string | null
  reference: string | null
  stockAfter: number
  createdBy: string | null
}

export interface AdminOrderListItem {
  number: string
  createdAt: string
  status: OrderStatus
  customerName: string
  email: string
  items: number
  total: number
}

export interface OrderLine {
  productId: number
  productName: string
  imageUrl: string
  unitPrice: number
  quantity: number
  lineTotal: number
}

export interface AdminOrder {
  number: string
  createdAt: string
  updatedAt: string | null
  status: OrderStatus
  nextStatuses: OrderStatus[]
  customerName: string
  email: string
  phone: string
  shipping: { street: string; city: string; province: string; postalCode: string }
  notes: string | null
  lines: OrderLine[]
  subtotal: number
  shippingCost: number
  total: number
}

export interface AdminUser {
  id: string
  email: string
  isActive: boolean
  isCurrentUser: boolean
}
