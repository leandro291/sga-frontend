import { useAuth } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

// Como `useInicio`: la caché es de cada usuario. Trae todos los periodos de una vez.
export function useCursos() {
  const { userId } = useAuth()
  return useQuery({
    queryKey: ['cursos', userId],
    queryFn: async ({ signal }) => {
      const { data, response } = await fetchClient.GET(
        '/api/v1/estudiante/cursos',
        { signal },
      )
      if (!data)
        throw new Error('GET /api/v1/estudiante/cursos', {
          cause: response.status,
        })
      return data
    },
    enabled: !!userId,
    retry: false,
  })
}
