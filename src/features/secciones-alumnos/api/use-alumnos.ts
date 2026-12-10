import { useAuth } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

// Se pide al elegir la sección; sin `id` no hay nada que pedir.
export function useAlumnos(id: number | undefined) {
  const { userId } = useAuth()
  return useQuery({
    queryKey: ['alumnos', userId, id],
    queryFn: async ({ signal }) => {
      const { data, response } = await fetchClient.GET(
        '/api/v1/secciones/{seccion_id}/alumnos',
        { params: { path: { seccion_id: id as number } }, signal },
      )
      if (!data)
        throw new Error('GET /api/v1/secciones/{seccion_id}/alumnos', {
          cause: response.status,
        })
      return data
    },
    enabled: !!userId && id !== undefined,
    retry: false,
  })
}
