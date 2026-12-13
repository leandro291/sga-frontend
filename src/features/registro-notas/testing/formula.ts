import type { components } from '@/lib/api/schema'

export type Formula = components['schemas']['Formula']

export const urlFormula = (id: number) =>
  `http://localhost:8000/api/v1/secciones/${id}/formula`

const practica = (unidad: number, bloqueada: boolean) => ({
  codigo: `P1U${unidad}`,
  nombre: `Práctica calificada 1 · Unidad ${unidad}`,
  unidad,
  peso: 25,
  obligatoria: true,
  bloqueada,
})

// ISEE504 02S en el seed: 4 × 25 %, con U1 a U3 cerradas.
export const FORMULA: Formula = {
  bloqueada: false,
  evaluaciones: [
    practica(1, true),
    practica(2, true),
    practica(3, true),
    practica(4, false),
  ],
  disponibles: [
    { codigo: 'EF', nombre: 'Examen final', unidad: 4 },
    { codigo: 'IF', nombre: 'Investigación formativa', unidad: 4 },
    { codigo: 'RS', nombre: 'Responsabilidad social', unidad: 4 },
  ],
}

/** Lo que responde el servidor tras agregar el examen final con 10 %. */
export const CON_EXAMEN: Formula = {
  bloqueada: false,
  evaluaciones: [
    ...FORMULA.evaluaciones.slice(0, 3),
    { ...practica(4, false), peso: 15 },
    {
      codigo: 'EF',
      nombre: 'Examen final',
      unidad: 4,
      peso: 10,
      obligatoria: false,
      bloqueada: false,
    },
  ],
  disponibles: FORMULA.disponibles.slice(1),
}

export const BLOQUEADA: Formula = {
  bloqueada: true,
  evaluaciones: [1, 2, 3, 4].map((u) => practica(u, true)),
  disponibles: [],
}
