import { useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'
import { useClaveMaterial } from './use-material-docente'

type Respuesta = { error?: unknown; response: Response }

// Los 4xx del servidor traen `{detail: "<texto>"}`: ese texto es el mensaje del
// error y el código HTTP va en `cause`. openapi-fetch lo entrega en `error`.
function revisar({ error, response }: Respuesta) {
  if (response.ok) return
  const detail = (error as { detail?: unknown } | undefined)?.detail
  throw new Error(
    typeof detail === 'string'
      ? detail
      : 'No se pudo guardar. Inténtalo de nuevo.',
    { cause: response.status },
  )
}

// Tras cada cambio, termine como termine, el servidor es la verdad: se vuelve a leer.
function useCambio<V>(hacer: (v: V) => Promise<Respuesta>) {
  const queryClient = useQueryClient()
  const queryKey = useClaveMaterial()
  return useMutation({
    mutationFn: async (v: V) => revisar(await hacer(v)),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  })
}

// El cuerpo del `POST` es multipart. Los tipos lo ven como `archivo: string`; el
// serializador por petición de openapi-fetch arma el `FormData` y el navegador
// pone el `Content-Type` con su `boundary`.
function subir(
  seccionId: number,
  campos: { tipo: 'silabo' | 'archivo'; archivo: File } & {
    semana?: number
    titulo?: string
  },
) {
  return fetchClient.POST('/api/v1/secciones/{seccion_id}/material', {
    params: { path: { seccion_id: seccionId } },
    body: { ...campos, archivo: '' },
    bodySerializer: () => {
      const datos = new FormData()
      for (const [clave, valor] of Object.entries(campos))
        datos.append(clave, typeof valor === 'number' ? String(valor) : valor)
      return datos
    },
  })
}

export function useSubirArchivo() {
  return useCambio(
    (v: { seccionId: number; semana: number; titulo: string; archivo: File }) =>
      subir(v.seccionId, {
        tipo: 'archivo',
        semana: v.semana,
        titulo: v.titulo,
        archivo: v.archivo,
      }),
  )
}

/** Sube el sílabo; si ya había uno, lo reemplaza (el servidor no da 409). */
export function useSubirSilabo() {
  return useCambio((v: { seccionId: number; archivo: File }) =>
    subir(v.seccionId, { tipo: 'silabo', archivo: v.archivo }),
  )
}

export function useAgregarEnlace() {
  return useCambio(
    (v: {
      seccionId: number
      tipo: 'enlace' | 'grabacion'
      semana: number
      titulo: string
      url: string
    }) => {
      const { seccionId, ...body } = v
      return fetchClient.POST(
        '/api/v1/secciones/{seccion_id}/material/enlaces',
        {
          params: { path: { seccion_id: seccionId } },
          body,
        },
      )
    },
  )
}

export function useRenombrarMaterial() {
  return useCambio((v: { id: number; titulo: string }) =>
    fetchClient.PATCH('/api/v1/material/{material_id}', {
      params: { path: { material_id: v.id } },
      body: { titulo: v.titulo },
    }),
  )
}

export function useQuitarMaterial() {
  return useCambio((v: { id: number }) =>
    fetchClient.DELETE('/api/v1/material/{material_id}', {
      params: { path: { material_id: v.id } },
    }),
  )
}

/**
 * Las acciones que `MaterialSemanas` recibe en modo editable. Cada una se
 * resuelve cuando la lectura ya se volvió a pedir, o falla con el `detail`.
 */
export function useEdicion() {
  return {
    subirArchivo: useSubirArchivo().mutateAsync,
    subirSilabo: useSubirSilabo().mutateAsync,
    agregarEnlace: useAgregarEnlace().mutateAsync,
    renombrar: useRenombrarMaterial().mutateAsync,
    quitar: useQuitarMaterial().mutateAsync,
  }
}

export type Edicion = ReturnType<typeof useEdicion>
