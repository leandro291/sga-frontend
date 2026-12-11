import { useAuth } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

// Como `useMaterialDocente`: la caché es de cada usuario y el código HTTP va en
// `cause`.
export function useMaterialEstudiante() {
  const { userId } = useAuth()
  return useQuery({
    queryKey: ['material-estudiante', userId],
    queryFn: async ({ signal }) => {
      const { data, response } = await fetchClient.GET(
        '/api/v1/estudiante/material',
        { signal },
      )
      if (!data)
        throw new Error('GET /api/v1/estudiante/material', {
          cause: response.status,
        })
      return data
    },
    enabled: !!userId,
    retry: false,
  })
}
