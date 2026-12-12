import { useMutation } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

/**
 * Pide el PDF del reconocimiento al mérito de un periodo (código, p. ej. `2026A`) y lo
 * deja en una URL `blob:`, como `useConstancia`. Quien la usa debe revocarla con
 * `URL.revokeObjectURL`. El nombre lo arma el front (el navegador no deja leer
 * `Content-Disposition` entre orígenes). Fuera del podio el servidor responde `404`.
 */
export function useReconocimiento() {
  return useMutation({
    mutationFn: async ({ periodo }: { periodo: string }) => {
      const { data, response } = await fetchClient.GET(
        '/api/v1/estudiante/merito/{periodo}/reconocimiento',
        { params: { path: { periodo } }, parseAs: 'blob' },
      )
      if (!data)
        throw new Error(
          'GET /api/v1/estudiante/merito/{periodo}/reconocimiento',
          { cause: response.status },
        )
      return {
        url: URL.createObjectURL(data),
        nombre: `Reconocimiento_${periodo}.pdf`,
      }
    },
  })
}
