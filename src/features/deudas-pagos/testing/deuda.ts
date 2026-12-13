import type { components } from '@/lib/api/schema'

export type Deuda = components['schemas']['DeudaEstudiante']

export const URL_DEUDA = 'http://localhost:8000/api/v1/estudiante/deuda'
