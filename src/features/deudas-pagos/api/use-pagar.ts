import { useAuth } from '@clerk/react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

/**
 * Pide la página de Stripe de una deuda y va a ella. La petición no lleva cuerpo:
 * el monto lo pone el back. Si el back la rechaza, el error lleva su `detail` de
 * mensaje y el código HTTP en `cause`; con un 409 («ya pagada» o «confirmándose»)
 * se relee la deuda, porque la lista en pantalla quedó vieja.
 */
export function usePagar() {
  const queryClient = useQueryClient()
  const { userId } = useAuth()
  return useMutation({
    mutationFn: async (deudaId: number) => {
      const { data, error, response } = await fetchClient.POST(
        '/api/v1/estudiante/deudas/{deuda_id}/pagar',
        { params: { path: { deuda_id: deudaId } } },
      )
      if (data) return data
      const detail = (error as { detail?: unknown } | undefined)?.detail
      throw new Error(typeof detail === 'string' ? detail : 'Pago rechazado', {
        cause: response.status,
      })
    },
    onSuccess: ({ url }) => window.location.assign(url),
    onError: (error) => {
      if (error.cause === 409)
        queryClient.invalidateQueries({ queryKey: ['deuda', userId] })
    },
  })
}
