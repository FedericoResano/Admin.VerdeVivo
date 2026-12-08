import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '../shared/api/http'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      // Un 4xx no se arregla reintentando (sesión vencida, no encontrado, validación).
      retry: (failureCount, error) => !(error instanceof ApiError && error.status >= 400 && error.status < 500) && failureCount < 2,
      refetchOnWindowFocus: true,
    },
  },
})
