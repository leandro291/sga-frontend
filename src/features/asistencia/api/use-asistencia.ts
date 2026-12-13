import { useAuth } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

// Como `useMaterialEstudiante`: la caché es de cada usuario y el código HTTP va en
// `cause`.
export function useAsistenciaEstudiante() {
  const { userId } = useAuth()
  return useQuery({
    queryKey: ['asistencia-estudiante', userId],
    queryFn: async ({ signal }) => {
      const { data, response } = await fetchClient.GET(
        '/api/v1/estudiante/asistencia',
        { signal },
      )
      if (!data)
        throw new Error('GET /api/v1/estudiante/asistencia', {
          cause: response.status,
        })
      return data
    },
    enabled: !!userId,
    retry: false,
  })
}
