import { useAuth } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

// Como `useMatricula`: la caché es de cada usuario. `staleTime` queda en 0, así
// «Ahora» se actualiza cuando la ventana vuelve a tener el foco.
export function useInicio() {
  const { userId } = useAuth()
  return useQuery({
    queryKey: ['inicio-estudiante', userId],
    queryFn: async ({ signal }) => {
      const { data, response } = await fetchClient.GET(
        '/api/v1/estudiante/inicio',
        { signal },
      )
      if (!data)
        throw new Error('GET /api/v1/estudiante/inicio', {
          cause: response.status,
        })
      return data
    },
    enabled: !!userId,
    retry: false,
  })
}
