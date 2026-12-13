import { useAuth } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

// Como `useInicio` del estudiante: la caché es de cada usuario y `staleTime` queda
// en 0, así «Ahora» se actualiza cuando la ventana vuelve a tener el foco.
export function useInicioDocente() {
  const { userId } = useAuth()
  return useQuery({
    queryKey: ['inicio-docente', userId],
    queryFn: async ({ signal }) => {
      const { data, response } = await fetchClient.GET(
        '/api/v1/docente/inicio',
        { signal },
      )
      if (!data)
        throw new Error('GET /api/v1/docente/inicio', {
          cause: response.status,
        })
      return data
    },
    enabled: !!userId,
    retry: false,
  })
}
