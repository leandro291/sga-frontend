import { $api } from '@/lib/api/client'

/**
 * Pide la página de Stripe de una deuda y va a ella. La petición no lleva cuerpo:
 * el monto lo pone el back.
 */
export function usePagar() {
  return $api.useMutation(
    'post',
    '/api/v1/estudiante/deudas/{deuda_id}/pagar',
    { onSuccess: ({ url }) => window.location.assign(url) },
  )
}
