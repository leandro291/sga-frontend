import { useAuth } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

// fetchClient y no $api.useQuery: openapi-react-query lanza solo el cuerpo, y el
// 401 y el 403 traen el mismo {detail}. El código HTTP viaja en `error.cause`.
export function useYo() {
  const { userId } = useAuth()
  return useQuery({
    queryKey: ['yo', userId],
    queryFn: async () => {
      const { data, response } = await fetchClient.GET('/api/v1/yo')
      if (!data) throw new Error('GET /api/v1/yo', { cause: response.status })
      return data
    },
    enabled: !!userId,
    retry: false,
  })
}
