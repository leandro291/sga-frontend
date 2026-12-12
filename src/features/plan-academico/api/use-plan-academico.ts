import { useAuth } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

// Como `useMerito`: la caché es de cada usuario y todo llega de una vez; los filtros,
// la búsqueda y el detalle se hacen en el front sobre estos datos.
export function usePlanAcademico() {
  const { userId } = useAuth()
  return useQuery({
    queryKey: ['plan-academico', userId],
    queryFn: async ({ signal }) => {
      const { data, response } = await fetchClient.GET(
        '/api/v1/estudiante/plan-academico',
        { signal },
      )
      if (!data)
        throw new Error('GET /api/v1/estudiante/plan-academico', {
          cause: response.status,
        })
      return data
    },
    enabled: !!userId,
    retry: false,
  })
}
