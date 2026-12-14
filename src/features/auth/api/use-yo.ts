import { useAuth } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

// fetchClient y no $api.useQuery: openapi-react-query lanza solo el cuerpo, y el
// 401 y el 403 traen el mismo {detail}. El código HTTP viaja en `error.cause` y el
// `detail`, en `error.message`.
export function useYo() {
  const { userId } = useAuth()
  return useQuery({
    queryKey: ['yo', userId],
    queryFn: async () => {
      const { data, error, response } = await fetchClient.GET('/api/v1/yo')
      if (!data) {
        // El esquema no declara la forma del cuerpo de error.
        const { detail } = (error ?? {}) as { detail?: string }
        throw new Error(detail, { cause: response.status })
      }
      return data
    },
    enabled: !!userId,
    retry: false,
  })
}
