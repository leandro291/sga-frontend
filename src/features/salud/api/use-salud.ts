import { $api } from '@/lib/api/client'

export function useSalud() {
  return $api.useQuery('get', '/api/v1/salud')
}
