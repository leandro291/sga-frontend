import { useAuth } from '@clerk/react'
import {
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'
import type { components } from '@/lib/api/schema'

const RUTA_SESIONES = '/api/v1/secciones/{seccion_id}/sesiones'
const RUTA = '/api/v1/secciones/{seccion_id}/sesiones/{horario_id}/{semana}'

// Como `useNotas`: la caché es de cada usuario y el código HTTP va en `cause`.
export function useSesiones(seccion: number) {
  const { userId } = useAuth()
  return useQuery({
    queryKey: ['sesiones', userId, seccion],
    queryFn: async ({ signal }) => {
      const { data, response } = await fetchClient.GET(RUTA_SESIONES, {
        params: { path: { seccion_id: seccion } },
        signal,
      })
      if (!data)
        throw new Error(`GET ${RUTA_SESIONES}`, { cause: response.status })
      return data
    },
    enabled: !!userId,
    retry: false,
  })
}

/** Una sesión con sus alumnos; sin `horario` y `semana` todavía no se pide. */
export function useSesion(seccion: number, horario?: number, semana?: number) {
  const { userId } = useAuth()
  return useQuery({
    queryKey: ['sesion', userId, seccion, horario, semana],
    queryFn: async ({ signal }) => {
      const { data, response } = await fetchClient.GET(RUTA, {
        params: {
          path: {
            seccion_id: seccion,
            horario_id: horario as number,
            semana: semana as number,
          },
        },
        signal,
      })
      if (!data) throw new Error(`GET ${RUTA}`, { cause: response.status })
      return data
    },
    enabled: !!userId && horario !== undefined && semana !== undefined,
    retry: false,
  })
}

/**
 * Guarda o corrige una sesión. La sesión va en las variables: se puede cambiar de
 * sesión mientras guarda. Si el servidor lo rechaza, el error es su `detail`.
 */
export function useGuardarSesion(seccion: number) {
  const { userId } = useAuth()
  const queryClient = useQueryClient()
  type Variables = {
    horario_id: number
    semana: number
    alumnos: Pick<
      components['schemas']['AlumnoDeSesion'],
      'detalle_id' | 'estado'
    >[]
  }
  const clave = (v: Variables) => [
    'sesion',
    userId,
    seccion,
    v.horario_id,
    v.semana,
  ]
  // Por clave y no por `isPending`: el PUT sigue en vuelo aunque la pantalla se remonte.
  const mutationKey = ['guardar-sesion', userId, seccion]
  const guardando = useIsMutating({ mutationKey }) > 0
  const mutacion = useMutation({
    mutationKey,
    mutationFn: async ({ horario_id, semana, alumnos }: Variables) => {
      const { data, error, response } = await fetchClient.PUT(RUTA, {
        params: { path: { seccion_id: seccion, horario_id, semana } },
        body: {
          marcas: alumnos.flatMap(({ detalle_id, estado }) =>
            estado ? [{ detalle_id, estado }] : [],
          ),
        },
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
    onSuccess: (data, variables) => {
      queryClient.setQueryData(clave(variables), data)
      queryClient.invalidateQueries({
        queryKey: ['sesiones', userId, seccion],
      })
    },
    // Pudo cambiar la lista de alumnos: se relee; el borrador se conserva.
    onError: (_, variables) =>
      queryClient.invalidateQueries({ queryKey: clave(variables) }),
  })
  return { ...mutacion, guardando }
}
