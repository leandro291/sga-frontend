import { useAuth } from '@clerk/react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'
import type { Celda } from '../utils/notas'

const RUTA = '/api/v1/secciones/{seccion_id}/notas'
const RUTA_EXCEL = '/api/v1/secciones/{seccion_id}/notas/excel'

export function useClaveNotas(id: number) {
  const { userId } = useAuth()
  return ['notas', userId, id]
}

// Como `useFormula`: la caché es de cada usuario y el código HTTP va en `cause`.
export function useNotas(id: number) {
  const { userId } = useAuth()
  return useQuery({
    queryKey: useClaveNotas(id),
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

/** Guarda solo las celdas cambiadas; si el servidor las rechaza, el error es su `detail`. */
export function useGuardarNotas(id: number) {
  const queryClient = useQueryClient()
  const queryKey = useClaveNotas(id)
  return useMutation({
    mutationFn: async (notas: Celda[]) => {
      const { data, error, response } = await fetchClient.PUT(RUTA, {
        params: { path: { seccion_id: id } },
        body: { notas },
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
    onSuccess: (data) => queryClient.setQueryData(queryKey, data),
    // Pudo cerrarse una unidad mientras se editaba: se relee antes de mostrar el error.
    onError: () => queryClient.invalidateQueries({ queryKey }),
  })
}

/**
 * Descarga el Excel de la sección: se pide como `blob`, porque un enlace no puede
 * mandar el token de Clerk. El nombre lo arma el front (el navegador no deja leer
 * `Content-Disposition` entre orígenes), como el del horario.
 */
export function useExcelNotas(id: number) {
  return useMutation({
    mutationFn: async (archivo: string) => {
      const { data, response } = await fetchClient.GET(RUTA_EXCEL, {
        params: { path: { seccion_id: id } },
        parseAs: 'blob',
      })
      if (!data)
        throw new Error(`GET ${RUTA_EXCEL}`, { cause: response.status })
      const url = URL.createObjectURL(data)
      const enlace = document.createElement('a')
      enlace.href = url
      enlace.download = archivo
      enlace.click()
      URL.revokeObjectURL(url)
    },
  })
}
