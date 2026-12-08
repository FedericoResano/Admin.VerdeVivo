import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { http } from '../shared/api/http'
import type { Session } from '../shared/api/types'

const sessionKey = ['session'] as const

/** Quién está logueado. La cookie es HttpOnly: la única forma de saberlo es preguntarle a la API. */
export function useSession() {
  return useQuery({
    queryKey: sessionKey,
    queryFn: ({ signal }) => http.get<Session>('/auth/me', undefined, signal),
    staleTime: Infinity,
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (credentials: { email: string; password: string }) => http.post<Session>('/auth/login', credentials),
    onSuccess: (session) => queryClient.setQueryData(sessionKey, session),
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => http.post<void>('/auth/logout'),
    onSettled: () => queryClient.clear(),
  })
}
