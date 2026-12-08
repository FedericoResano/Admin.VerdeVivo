import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { http } from '../../shared/api/http'
import type {
  AdminProduct,
  AdminProductListItem,
  AdminProductStatus,
  Lookups,
  PagedResult,
  ProductImage,
  ProductUpsert,
  StockMovement,
  StockMovementReason,
} from '../../shared/api/types'

export interface ProductFilters {
  search?: string
  categoryId?: number
  status?: AdminProductStatus
  page?: number
}

export const productKeys = {
  all: ['products'] as const,
  list: (filters: ProductFilters) => ['products', 'list', filters] as const,
  detail: (id: number) => ['products', 'detail', id] as const,
  movements: (id: number) => ['products', 'movements', id] as const,
}

export function useLookups() {
  return useQuery({
    queryKey: ['lookups'],
    queryFn: ({ signal }) => http.get<Lookups>('/lookups', undefined, signal),
    staleTime: 5 * 60_000,
  })
}

export function useProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: productKeys.list(filters),
    queryFn: ({ signal }) => http.get<PagedResult<AdminProductListItem>>('/products', { ...filters, pageSize: 20 }, signal),
    placeholderData: keepPreviousData,
  })
}

export function useProduct(id: number | undefined) {
  return useQuery({
    queryKey: productKeys.detail(id ?? 0),
    queryFn: ({ signal }) => http.get<AdminProduct>(`/products/${id}`, undefined, signal),
    enabled: id !== undefined,
  })
}

/** Después de cada cambio: el detalle queda con la respuesta del servidor y el listado se recarga. */
function useProductCache() {
  const queryClient = useQueryClient()
  return {
    setDetail: (product: AdminProduct) => queryClient.setQueryData(productKeys.detail(product.id), product),
    refreshDetail: (id: number) => queryClient.invalidateQueries({ queryKey: productKeys.detail(id) }),
    refreshLists: () => queryClient.invalidateQueries({ queryKey: ['products', 'list'] }),
    refreshMovements: (id: number) => queryClient.invalidateQueries({ queryKey: productKeys.movements(id) }),
  }
}

export function useSaveProduct(id: number | undefined) {
  const cache = useProductCache()
  return useMutation({
    mutationFn: (body: ProductUpsert) =>
      id === undefined ? http.post<AdminProduct>('/products', body) : http.put<AdminProduct>(`/products/${id}`, body),
    onSuccess: (product) => {
      cache.setDetail(product)
      void cache.refreshLists()
    },
  })
}

export function useStockMovements(id: number) {
  return useQuery({
    queryKey: productKeys.movements(id),
    queryFn: ({ signal }) => http.get<StockMovement[]>(`/products/${id}/stock-movements`, undefined, signal),
  })
}

export function useAdjustStock(id: number) {
  const cache = useProductCache()
  return useMutation({
    mutationFn: (body: { quantity: number; reason: StockMovementReason; note: string }) =>
      http.post<StockMovement>(`/products/${id}/stock-movements`, body),
    onSuccess: () => {
      void cache.refreshDetail(id)
      void cache.refreshMovements(id)
      void cache.refreshLists()
    },
  })
}

export function useUploadImage(id: number) {
  return useMutation({
    mutationFn: (file: File) => {
      const form = new FormData()
      form.append('file', file)
      return http.upload<ProductImage>(`/products/${id}/images`, form)
    },
  })
}

export function useImageActions(id: number) {
  const cache = useProductCache()
  const onSettled = () => {
    void cache.refreshDetail(id)
    void cache.refreshLists()
  }
  return {
    remove: useMutation({ mutationFn: (imageId: number) => http.delete<void>(`/products/${id}/images/${imageId}`), onSettled }),
    reorder: useMutation({
      mutationFn: (imageIds: number[]) => http.put<ProductImage[]>(`/products/${id}/images/order`, { imageIds }),
      onSettled,
    }),
    refresh: onSettled,
  }
}
