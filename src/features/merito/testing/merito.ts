import type { components } from '@/lib/api/schema'

// El orden de mérito de Alejandra en el seed: 2026B en curso y cuatro periodos publicados.
export type OrdenDeMerito = components['schemas']['OrdenDeMerito']
export type PeriodoMerito = components['schemas']['PeriodoMerito']

export const URL_MERITO = 'http://localhost:8000/api/v1/estudiante/merito'

const periodo = (
  codigo: string,
  ciclo: number,
  puesto: number,
  promedio: number,
  empate = false,
): PeriodoMerito => ({
  periodo: codigo,
  ciclo,
  merito: { puesto, total: 44, promedio, ciclo, empate },
})

export const EN_CURSO: PeriodoMerito = {
  periodo: '2026B',
  ciclo: 5,
  merito: null,
}
export const PODIO = periodo('2026A', 4, 2, 14.4)
export const FUERA = periodo('2025B', 3, 19, 14.08)
export const PODIO_2025 = periodo('2025A', 2, 3, 14.23, true)
export const ANTIGUO = periodo('2024B', 1, 15, 14.43)

export const PERIODOS = [EN_CURSO, PODIO, FUERA, PODIO_2025, ANTIGUO]

export const MERITO: OrdenDeMerito = {
  promedio_acumulado: 14.28,
  periodos: PERIODOS,
}
