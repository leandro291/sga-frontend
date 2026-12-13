import { useAuth } from '@clerk/react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'
import type { components } from '@/lib/api/schema'
import { useClaveNotas } from './use-notas'

type Peso = components['schemas']['PesoNuevo']

const RUTA = '/api/v1/secciones/{seccion_id}/formula'

function useClaveFormula(id: number) {
  const { userId } = useAuth()
  return ['formula', userId, id]
}

// Como `useAlumnos`: la caché es de cada usuario y el código HTTP va en `cause`.
export function useFormula(id: number) {
  const { userId } = useAuth()
  return useQuery({
    queryKey: useClaveFormula(id),
    queryFn: async ({ signal }) => {
      const { data, response } = await fetchClient.GET(RUTA, {
        params: { path: { seccion_id: id } },
        signal,
      })
      if (!data) throw new Error(`GET ${RUTA}`, { cause: response.status })
      return data
    },
    enabled: !!userId,
    retry: false,
  })
}

/** Guarda la lista completa; si el servidor la rechaza, el error es su `detail`. */
export function useGuardarFormula(id: number) {
  const queryClient = useQueryClient()
  const queryKey = useClaveFormula(id)
  const claveNotas = useClaveNotas(id)
  return useMutation({
    mutationFn: async (evaluaciones: Peso[]) => {
      const { data, error, response } = await fetchClient.PUT(RUTA, {
        params: { path: { seccion_id: id } },
        body: { evaluaciones },
      })
      if (data) return data
      const detail = (error as { detail?: unknown } | undefined)?.detail
      throw new Error(
        typeof detail === 'string'
          ? detail
          : 'No se pudo guardar. Inténtalo de nuevo.',
        { cause: response.status },
      )
    },
    // Las columnas de la tabla de notas salen de la fórmula: se relee la tabla.
    onSuccess: (data) => {
      queryClient.setQueryData(queryKey, data)
      queryClient.invalidateQueries({ queryKey: claveNotas })
    },
    // Pudo cerrarse una unidad mientras se editaba: se relee antes de mostrar el error.
    onError: () => queryClient.invalidateQueries({ queryKey }),
  })
}
