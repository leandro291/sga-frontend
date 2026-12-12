import type { components } from '@/lib/api/schema'

// Las tres secciones del Dr. Villanueva (ids del seed) el jueves 3 de diciembre de 2026
// a las 11:20: la teoría de ISEE504 02S ya terminó y su práctica está en curso.
// Solo 02S tiene enlace de clase; el laboratorio de ISEE302 es del grupo 90G.
export const FECHA = '2026-12-03'
export const HORA = '11:20:03.123456'

type Seccion = components['schemas']['SeccionDelDocente']

const bloque = (
  tipo: 'T' | 'P' | 'L',
  dia: number,
  inicio: string,
  fin: string,
  aula: string,
  grupo: string | null = null,
) => ({ tipo, dia, inicio: `${inicio}:00`, fin: `${fin}:00`, aula, grupo })

export const SECCIONES: Seccion[] = [
  {
    id: 3,
    curso_codigo: 'ISEE302',
    curso_nombre: 'Física II',
    seccion: '03S',
    enlace_clase: null,
    bloques: [
      bloque('T', 5, '08:00', '11:20', 'Aula 108'),
      bloque('L', 5, '11:20', '13:00', 'Lab. de Física 1', '90G'),
    ],
  },
  {
    id: 1,
    curso_codigo: 'ISEE504',
    curso_nombre: 'Sistemas Digitales',
    seccion: '01S',
    enlace_clase: null,
    bloques: [
      bloque('T', 2, '13:50', '15:30', 'Aula 302'),
      bloque('P', 3, '08:00', '11:20', 'Aula 302'),
    ],
  },
  {
    id: 2,
    curso_codigo: 'ISEE504',
    curso_nombre: 'Sistemas Digitales',
    seccion: '02S',
    enlace_clase: 'https://meet.google.com/abc-defg-hij',
    bloques: [
      bloque('T', 4, '08:00', '09:40', 'Aula 302'),
      bloque('P', 4, '09:40', '13:00', 'Aula 302'),
    ],
  },
]

/** Alumnos por id de sección (los de `GET /api/v1/docente/secciones`). */
export const ALUMNOS: Record<number, number> = { 3: 14, 1: 22, 2: 22 }
