import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { http } from '../../shared/api/http'
import type { AdminOrder, AdminOrderListItem, OrderStatus, PagedResult } from '../../shared/api/types'

export interface OrderFilters {
  search?: string
  status?: OrderStatus
  page?: number
}

export function useOrders(filters: OrderFilters) {
  return useQuery({
    queryKey: ['orders', 'list', filters],
    queryFn: ({ signal }) => http.get<PagedResult<AdminOrderListItem>>('/orders', { ...filters, pageSize: 20 }, signal),
    placeholderData: keepPreviousData,
  })
}

export function useOrder(number: string) {
  return useQuery({
    queryKey: ['orders', 'detail', number],
    queryFn: ({ signal }) => http.get<AdminOrder>(`/orders/${number}`, undefined, signal),
  })
}

export function useChangeOrderStatus(number: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (status: OrderStatus) => http.put<AdminOrder>(`/orders/${number}/status`, { status }),
    onSuccess: (order) => {
      queryClient.setQueryData(['orders', 'detail', number], order)
      void queryClient.invalidateQueries({ queryKey: ['orders', 'list'] })
      // Cancelar devuelve stock: los productos cambian.
      if (order.status === 'Cancelado') void queryClient.invalidateQueries({ queryKey: ['products'] })
    },
  })
}
