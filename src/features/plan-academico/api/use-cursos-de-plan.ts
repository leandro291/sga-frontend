import { useAuth } from '@clerk/react'
import { useQuery } from '@tanstack/react-query'
import { fetchClient } from '@/lib/api/client'

/** Los cursos de un plan que no es el del alumno; sin `planId` no pide nada. */
export function useCursosDePlan(planId: number | undefined) {
  const { userId } = useAuth()
  return useQuery({
    queryKey: ['cursos-de-plan', userId, planId],
    queryFn: async ({ signal }) => {
      const { data, response } = await fetchClient.GET(
        '/api/v1/estudiante/planes/{plan_id}',
        { params: { path: { plan_id: planId as number } }, signal },
      )
      if (!data)
        throw new Error('GET /api/v1/estudiante/planes/{plan_id}', {
          cause: response.status,
        })
      return data
    },
    enabled: !!userId && planId !== undefined,
    retry: false,
  })
}
