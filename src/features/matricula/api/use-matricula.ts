import { useAuth } from '@clerk/react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { $api, fetchClient } from '@/lib/api/client'

// Como `useYo`: la caché es de cada usuario, no se mezcla al cambiar de cuenta.
function useClave() {
  const { userId } = useAuth()
  return ['matricula', userId]
}

// fetchClient y no $api.useQuery: el 404 («no hay periodo») se muestra distinto
// de un error, y openapi-react-query lanza solo el cuerpo. El código va en `cause`.
export function useMatricula() {
  return useQuery({
    queryKey: useClave(),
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

/**
 * Guarda la lista completa de secciones; la respuesta reemplaza la caché. Si
 * falla (p. ej. un `409` de cupo), vuelve a pedir la matrícula para dejar al día
 * los cupos y la validación.
 */
export function useGuardarBorrador() {
  const queryClient = useQueryClient()
  const queryKey = useClave()
  return $api.useMutation('put', '/api/v1/matricula', {
    onSuccess: (data) => queryClient.setQueryData(queryKey, data),
    onError: () => queryClient.invalidateQueries({ queryKey }),
  })
}

/** Completa la matrícula; la respuesta (`completado`) reemplaza la caché. */
export function useCompletar() {
  const queryClient = useQueryClient()
  const queryKey = useClave()
  return $api.useMutation('post', '/api/v1/matricula/completar', {
    onSuccess: (data) => queryClient.setQueryData(queryKey, data),
  })
}
