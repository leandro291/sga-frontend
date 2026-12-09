import { useMutation } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

/**
 * Pide el PDF de la constancia y lo deja en una URL `blob:` para el visor: el
 * `<iframe>` no puede mandar el token de Clerk. Quien la usa debe revocarla con
 * `URL.revokeObjectURL`. El nombre llega de fuera (el que pone el back en
 * `Content-Disposition`): el navegador no deja leer ese encabezado entre
 * orígenes sin `Access-Control-Expose-Headers`.
 */
export function useConstancia() {
  return useMutation({
    mutationFn: async (nombre: string) => {
      const { data, response } = await fetchClient.GET(
        '/api/v1/estudiante/constancia',
        { parseAs: 'blob' },
      )
      if (!data)
        throw new Error('GET /api/v1/estudiante/constancia', {
          cause: response.status,
        })
      return { url: URL.createObjectURL(data), nombre }
    },
  })
}
