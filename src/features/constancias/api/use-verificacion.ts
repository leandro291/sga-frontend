import { useQuery } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

// fetchClient y no $api.useQuery: el 404 («no existe») no es un error de red y
// el código HTTP viaja en `error.cause`, como en `useYo`. Es público: sin sesión
// no sale `Authorization`.
export function useVerificacion(codigo: string) {
  return useQuery({
    queryKey: ['verificacion', codigo],
    queryFn: async () => {
      const { data, response } = await fetchClient.GET(
        '/api/v1/verificar/{codigo}',
        { params: { path: { codigo } } },
      )
      if (!data)
        throw new Error('GET /api/v1/verificar', { cause: response.status })
      return data
    },
    retry: false,
  })
}
