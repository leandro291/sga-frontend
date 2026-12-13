import { useAuth } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

// Como `useInicio`: la caché es de cada usuario y el código HTTP va en `error.cause`.
// `staleTime` en 0: «Verificar pago» y volver a la ventana releen el dato real.
export function useDeuda({ activa = true } = {}) {
  const { userId } = useAuth()
  return useQuery({
    queryKey: ['deuda', userId],
    queryFn: async ({ signal }) => {
      const { data, response } = await fetchClient.GET(
        '/api/v1/estudiante/deuda',
        { signal },
      )
      if (!data)
        throw new Error('GET /api/v1/estudiante/deuda', {
          cause: response.status,
        })
      return data
    },
    enabled: activa && !!userId,
    retry: false,
  })
}
