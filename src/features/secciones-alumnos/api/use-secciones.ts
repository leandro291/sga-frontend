import { useAuth } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

// Como `useCursos`: la caché es de cada usuario y el código HTTP viaja en `error.cause`.
export function useSecciones() {
  const { userId } = useAuth()
  return useQuery({
    queryKey: ['secciones-docente', userId],
    queryFn: async ({ signal }) => {
      const { data, response } = await fetchClient.GET(
        '/api/v1/docente/secciones',
        { signal },
      )
      if (!data)
        throw new Error('GET /api/v1/docente/secciones', {
          cause: response.status,
        })
      return data
    },
    enabled: !!userId,
    retry: false,
  })
}
