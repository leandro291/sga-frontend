import { useAuth } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

// Como `useMerito`: la caché es de cada usuario. Trae todos los periodos de una vez.
export function useCalificaciones() {
  const { userId } = useAuth()
  return useQuery({
    queryKey: ['calificaciones', userId],
    queryFn: async ({ signal }) => {
      const { data, response } = await fetchClient.GET(
        '/api/v1/estudiante/calificaciones',
        { signal },
      )
      if (!data)
        throw new Error('GET /api/v1/estudiante/calificaciones', {
          cause: response.status,
        })
      return data
    },
    enabled: !!userId,
    retry: false,
  })
}
