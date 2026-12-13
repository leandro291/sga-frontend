import { useAuth } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

// Como `useInicio`: la caché es de cada usuario y el código HTTP va en `error.cause`.
// `staleTime` en 0: «Verificar pago» y volver a la ventana releen el dato real.
// `sondear`: al volver de Stripe su aviso puede tardar, así que se relee cada 2 s
// hasta que no quede deuda.
export function useDeuda({ activa = true, sondear = false } = {}) {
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
    refetchInterval: ({ state }) =>
      sondear && state.data?.deuda_pendiente !== false ? 2000 : false,
  })
}
