import type { components } from '@/lib/api/schema'

// Parte de la matrícula de Alejandra (2027A) para las pruebas de la feature.
export type Curso = components['schemas']['CursoMatricula']
export type Matricula = components['schemas']['Matricula']
export type Bloque = components['schemas']['Bloque']

export const URL_MATRICULA = 'http://localhost:8000/api/v1/matricula'
export const T: Bloque = {
  tipo: 'T',
  dia: 1,
  inicio: '08:00:00',
  fin: '09:40:00',
}
export const L: Bloque = {
  tipo: 'L',
  dia: 3,
  inicio: '13:50:00',
  fin: '17:10:00',
}
export const P: Bloque = {
  tipo: 'P',
  dia: 4,
  inicio: '09:40:00',
  fin: '11:20:00',
}

export function curso(codigo: string, otros: Partial<Curso> = {}): Curso {
  return {
    codigo,
    nombre: `Curso ${codigo}`,
    creditos: 4,
    condicion: 'obligatorio',
    ciclo: 6,
    requisitos: [],
    elegida: null,
    secciones: [],
    ...otros,
  }
}

export const grupo = (
  id: number,
  codigo: string,
  libres: number,
  bloque = L,
) => ({
  id,
  codigo,
  libres,
  cupo: 11,
  bloques: [bloque],
})

// 4 elegidos del seed, ISEE605 sin
// marcar con grupos de práctica e ISEE6E1 lleno.
export const MATRICULA: Matricula = {
  periodo: '2027A',
  plazo_inicio: '2027-03-15',
  plazo_fin: '2027-03-26',
  plan: 'Plan de estudios 2023',
  sede: 'Callao',
  deuda_pendiente: true,
  numero: '52-1068204',
  estado: 'borrador',
  habilita_desde: null,
  max_creditos: 22,
  validacion: { creditos: 16, cruces: [], sin_cupo: [], correquisitos: [] },
  cursos: [
    curso('ISEE601', {
      elegida: { seccion: 6011, grupo: 6111 },
      secciones: [
        {
          id: 6011,
          codigo: '01S',
          libres: 21,
          cupo: 22,
          bloques: [T],
          grupos: [grupo(6111, '90G', 10), grupo(6112, '91G', 11)],
        },
        {
          id: 6012,
          codigo: '02S',
          libres: 22,
          cupo: 22,
          bloques: [T],
          grupos: [grupo(6121, '90G', 0), grupo(6122, '91G', 11)],
        },
      ],
    }),
    curso('ISEE602', {
      elegida: { seccion: 6022, grupo: null },
      secciones: [
        {
          id: 6021,
          codigo: '01S',
          libres: 22,
          cupo: 22,
          bloques: [T],
          grupos: [grupo(6211, '90G', 11, P), grupo(6212, '91G', 11, P)],
        },
        {
          id: 6022,
          codigo: '02S',
          libres: 21,
          cupo: 22,
          bloques: [T, P],
          grupos: [],
        },
      ],
    }),
    ...[603, 604].map((n) =>
      curso(`ISEE${n}`, {
        elegida: { seccion: n, grupo: n * 10 },
        secciones: [
          {
            id: n,
            codigo: '01S',
            libres: 21,
            cupo: 22,
            bloques: [T],
            grupos: [grupo(n * 10, '90G', 10)],
          },
        ],
      }),
    ),
    curso('ISEE605', {
      requisitos: [{ codigo: 'ISEE501', aprobado: true }],
      secciones: [
        {
          id: 6051,
          codigo: '01S',
          libres: 20,
          cupo: 22,
          bloques: [T],
          grupos: [grupo(6511, '90G', 9, P), grupo(6512, '91G', 11, P)],
        },
        {
          id: 6052,
          codigo: '02S',
          libres: 18,
          cupo: 22,
          bloques: [T, P],
          grupos: [],
        },
      ],
    }),
    curso('ISEE6E1', {
      condicion: 'electivo',
      secciones: [
        {
          id: 6061,
          codigo: '01S',
          libres: 0,
          cupo: 22,
          bloques: [T],
          grupos: [],
        },
      ],
    }),
  ],
}
