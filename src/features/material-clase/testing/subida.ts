import { vi } from 'vitest'
import { fetchClient } from '@/lib/api/client'

/**
 * jsdom y el `fetch` de Node no se entienden con `FormData` (la petición muere
 * antes de llegar a MSW), así que la subida se prueba sin red: se espía `POST`,
 * se le da una respuesta y se lee lo que el serializador habría enviado.
 */
export function simularSubida(estado = 201, detail?: string) {
  const POST = vi.spyOn(fetchClient, 'POST').mockResolvedValue({
    response: new Response(null, { status: estado }),
    ...(detail ? { error: { detail } } : {}),
  } as never)
  return {
    POST,
    /** Ruta, `seccion_id` y campos del último `POST`. */
    enviado() {
      const [ruta, opciones] = POST.mock.calls.at(-1) as unknown as [
        string,
        {
          params: { path: { seccion_id: number } }
          bodySerializer: () => FormData
        },
      ]
      const campos: Record<string, FormDataEntryValue> = {}
      opciones.bodySerializer().forEach((valor, clave) => {
        campos[clave] = valor
      })
      return { ruta, seccionId: opciones.params.path.seccion_id, campos }
    },
  }
}
