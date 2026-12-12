import type { components } from '@/lib/api/schema'

// Parte de lo que ve Alejandra en 2026B (semana 14): un curso con teoría y práctica de
// grupo, y otro inhabilitado.
export type AsistenciaEstudiante =
  components['schemas']['AsistenciaEstudiante']
export type SeccionAsistencia = components['schemas']['SeccionAsistencia']
type Bloque = components['schemas']['BloqueDeAlumno']
type Marca = NonNullable<Bloque['semanas'][number]['marca']>

export const URL_ASISTENCIA =
  'http://localhost:8000/api/v1/estudiante/asistencia'

const SEMANA_ACTUAL = 14

// Lunes 2026-08-31 + 7 días por semana + (día - 1).
const fechaDe = (semana: number, dia: number) =>
  new Date(Date.UTC(2026, 7, 31 + 7 * (semana - 1) + dia - 1))
    .toISOString()
    .slice(0, 10)

/** `patron`: una letra por semana (A, T, F, J); `.` sin marca y `*` la clase de ahora. */
function bloque(
  horario_id: number,
  tipo: Bloque['tipo'],
  grupo: string | null,
  dia: number,
  [inicio, fin]: [string, string],
  aula: string,
  patron: string,
): Bloque {
  return {
    horario_id,
    tipo,
    grupo,
    dia,
    inicio,
    fin,
    aula,
    semanas: [...patron].map((letra, i) => ({
      semana: i + 1,
      fecha: fechaDe(i + 1, dia),
      marca: '.*'.includes(letra) ? null : (letra as Marca),
      ahora: letra === '*',
    })),
  }
}

/** Los totales, el % y el estado salen de las marcas como los daría el servidor. */
function seccion(
  datos: Pick<
    SeccionAsistencia,
    'id' | 'curso_codigo' | 'curso_nombre' | 'seccion'
  >,
  bloques: Bloque[],
): SeccionAsistencia {
  const totales = { A: 0, T: 0, F: 0, J: 0 }
  for (const b of bloques)
    for (const s of b.semanas) if (s.marca) totales[s.marca]++
  const programadas = 16 * bloques.length
  return {
    ...datos,
    programadas,
    totales,
    porcentaje: Math.round(100 - (100 * totales.F) / programadas),
    inhabilitado: totales.F >= 0.3 * programadas,
    bloques,
  }
}

export const PROGRAMACION: SeccionAsistencia = seccion(
  {
    id: 2,
    curso_codigo: 'ISEE503',
    curso_nombre: 'Programación Web II',
    seccion: '01S',
  },
  [
    bloque(
      1,
      'T',
      null,
      1,
      ['13:50:00', '15:30:00'],
      'Aula 301',
      'AAAAAATAAAAAAA..',
    ),
    bloque(
      2,
      'P',
      '02P',
      3,
      ['08:00:00', '09:40:00'],
      'Lab. de Cómputo 2',
      'AAAAAAAAAAFAA*..',
    ),
  ],
)

export const DIGITALES: SeccionAsistencia = seccion(
  {
    id: 3,
    curso_codigo: 'ISEE504',
    curso_nombre: 'Sistemas Digitales',
    seccion: '02S',
  },
  [
    bloque(
      3,
      'T',
      null,
      4,
      ['08:00:00', '09:40:00'],
      'Aula 204',
      'AFFFATFFJFAFAA..',
    ),
    bloque(
      4,
      'P',
      null,
      4,
      ['09:40:00', '11:20:00'],
      'Aula 204',
      'AAFFAAFFAAFFAA..',
    ),
  ],
)

export const ASISTENCIA: AsistenciaEstudiante = {
  periodo: { codigo: '2026B', inicio: '2026-08-31', fin: '2026-12-19' },
  semana_actual: SEMANA_ACTUAL,
  secciones: [PROGRAMACION, DIGITALES],
}
