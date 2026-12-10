import { useAuth } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

export function useClaveMaterial() {
  const { userId } = useAuth()
  return ['material-docente', userId]
}

// Como `useCursos`: la caché es de cada usuario y el código HTTP va en `cause`
// (un estudiante recibe 403).
export function useMaterialDocente() {
  const { userId } = useAuth()
  return useQuery({
    queryKey: useClaveMaterial(),
    queryFn: async ({ signal }) => {
      const { data, response } = await fetchClient.GET(
        '/api/v1/docente/material',
        { signal },
      )
      if (!data)
        throw new Error('GET /api/v1/docente/material', {
          cause: response.status,
        })
      return data
    },
    enabled: !!userId,
    retry: false,
  })
}
