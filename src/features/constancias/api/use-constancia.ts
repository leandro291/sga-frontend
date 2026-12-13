import { useMutation } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

/**
 * Pide el PDF de la constancia y lo deja en una URL `blob:` para el visor: el
 * `<iframe>` no puede mandar el token de Clerk. Quien la usa debe revocarla con
 * `URL.revokeObjectURL`. La constancia es de un periodo (código, p. ej. `2027A`).
 * El nombre del archivo lo arma el front: el navegador no deja leer
 * `Content-Disposition` entre orígenes sin `Access-Control-Expose-Headers`.
 */
export function useConstancia() {
  return useMutation({
    mutationFn: async ({
      periodo,
      numero,
    }: {
      periodo: string
      numero: string
    }) => {
      const { data, response } = await fetchClient.GET(
        '/api/v1/matricula/{periodo}/constancia',
        { params: { path: { periodo } }, parseAs: 'blob' },
      )
      if (!data)
        throw new Error('GET /api/v1/matricula/{periodo}/constancia', {
          cause: response.status,
        })
      return {
        url: URL.createObjectURL(data),
        nombre: `Constancia_Matricula_${periodo}_${numero}.pdf`,
      }
    },
  })
}
