import { expect, it } from 'vitest'
import { MATRICULA } from '../testing/matricula'
import { pendientes, unir } from './validacion'

const SIN_DEUDA = { ...MATRICULA, deuda_pendiente: false }
const con = (validacion: Partial<typeof MATRICULA.validacion>) => ({
  ...SIN_DEUDA,
  validacion: { ...MATRICULA.validacion, ...validacion },
})

it('sin nada pendiente la lista va vacía', () => {
  expect(pendientes(SIN_DEUDA)).toEqual([])
})

it('cada regla incumplida da su texto', () => {
  expect(pendientes(MATRICULA)).toEqual(['pagar el derecho de matrícula'])
  expect(pendientes(con({ creditos: 24 }))).toEqual(['bajar a 22 créditos'])
  expect(pendientes(con({ creditos: 0 }))).toEqual(['elegir al menos un curso'])
  expect(
    pendientes(
      con({
        cruces: [
          { cursos: ['ISEE602', 'ISEE603'], dia: 4, inicio: '08:00:00' },
        ],
      }),
    ),
  ).toEqual(['resolver el cruce de horario'])
  expect(pendientes(con({ sin_cupo: ['ISEE603'] }))).toEqual([
    'cambiar ISEE603 por una sección con cupo',
  ])
  expect(
    pendientes(
      con({ correquisitos: [{ curso: 'ISEE604', requiere: 'ISEE605' }] }),
    ),
  ).toEqual(['llevar ISEE604 con ISEE605'])
})

it('unir pone «y» antes del último', () => {
  expect(unir(['a', 'b', 'c'])).toBe('a, b y c')
})
