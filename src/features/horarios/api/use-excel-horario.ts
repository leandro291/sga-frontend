import { useMutation } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

/**
 * Descarga el Excel del horario: se pide como `blob`, porque un enlace no puede
 * mandar el token de Clerk. El nombre lo arma el front, como en la constancia:
 * el navegador no deja leer `Content-Disposition` entre orígenes.
 */
export function useExcelHorario() {
  return useMutation({
    mutationFn: async (periodo: string) => {
      const { data, response } = await fetchClient.GET(
        '/api/v1/estudiante/horario/excel',
        { parseAs: 'blob' },
      )
      if (!data)
        throw new Error('GET /api/v1/estudiante/horario/excel', {
          cause: response.status,
        })
      const url = URL.createObjectURL(data)
      const enlace = document.createElement('a')
      enlace.href = url
      enlace.download = `Horario_${periodo}.xlsx`
      enlace.click()
      URL.revokeObjectURL(url)
    },
  })
}
