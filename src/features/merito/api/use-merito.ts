import { useAuth } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

// Como `useCursos`: la caché es de cada usuario. Trae todos los periodos de una vez.
export function useMerito() {
  const { userId } = useAuth()
  return useQuery({
    queryKey: ['merito', userId],
    queryFn: async ({ signal }) => {
      const { data, response } = await fetchClient.GET(
        '/api/v1/estudiante/merito',
        { signal },
      )
      if (!data)
        throw new Error('GET /api/v1/estudiante/merito', {
          cause: response.status,
        })
      return data
    },
    enabled: !!userId,
    retry: false,
  })
}
