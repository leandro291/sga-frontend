import { useQuery, useQueryClient } from '@tanstack/react-query'
import { $api, fetchClient } from '@/lib/api/client'

// La misma clave que daría $api.useQuery('get', '/api/v1/matricula').
const CLAVE = $api.queryOptions('get', '/api/v1/matricula').queryKey

// fetchClient y no $api.useQuery: el 404 («no hay periodo») se muestra distinto
// de un error, y openapi-react-query lanza solo el cuerpo. El código va en `cause`.
export function useMatricula() {
  return useQuery({
    queryKey: CLAVE,
    queryFn: async ({ signal }) => {
      const { data, response } = await fetchClient.GET('/api/v1/matricula', {
        signal,
      })
      if (!data)
        throw new Error('GET /api/v1/matricula', { cause: response.status })
      return data
    },
    retry: false,
  })
}

/** Guarda la lista completa de secciones; la respuesta reemplaza la caché. */
export function useGuardarBorrador() {
  const queryClient = useQueryClient()
  return $api.useMutation('put', '/api/v1/matricula', {
    onSuccess: (data) => queryClient.setQueryData(CLAVE, data),
  })
}
