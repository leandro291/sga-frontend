import { expect, it } from 'vitest'
import { CURSOS, PLAN } from '../testing/plan'
import {
  cicloCorto,
  cicloTitulo,
  filtrarCursos,
  lista,
  planCorto,
  resumenCiclo,
  textoEstado,
  tipoDeHoras,
} from './formato'

const curso = (codigo: string) => {
  const c = CURSOS.find((k) => k.codigo === codigo)
  if (!c) throw new Error(codigo)
  return c
}

it('los ciclos salen como «05 - Quinto» y «Ciclo 05 · Quinto»', () => {
  expect(cicloCorto(5)).toBe('05 - Quinto')
  expect(cicloTitulo(10)).toBe('Ciclo 10 · Décimo')
})

it('el tipo de hora lectiva sale de las horas semanales', () => {
  expect(tipoDeHoras(curso('ISEG101'))).toBe('Teórico-Práctico')
  expect(tipoDeHoras(curso('ISEG104'))).toBe('Teórico-Laboratorio')
})

it('el estado lleva la nota solo si está aprobado', () => {
  expect(textoEstado(curso('ISEG101'))).toBe('Aprobado · 15')
  expect(textoEstado(curso('ISEE501'))).toBe('En curso')
})

it('el resumen del ciclo usa los números del servidor', () => {
  const [c1, , c3, , c5] = PLAN.ciclos
  expect(resumenCiclo(c1)).toBe('7 cursos · 21 créditos · todos aprobados')
  expect(resumenCiclo(c3)).toBe(
    '7 cursos · 25 créditos · 6 aprobados · 1 por llevar',
  )
  expect(resumenCiclo(c5)).toBe('5 cursos · 20 créditos · 5 en curso')
})

it('filtra por estado y por código o nombre sin tildes ni mayúsculas', () => {
  expect(
    filtrarCursos(CURSOS, 'todos', 'DISCRETA').map((c) => c.codigo),
  ).toEqual(['ISEE304'])
  expect(filtrarCursos(CURSOS, 'todos', 'electronica')).toHaveLength(1)
  expect(filtrarCursos(CURSOS, 'cursando', 'isee50')).toHaveLength(5)
  expect(filtrarCursos(CURSOS, 'aprobado', 'isee304')).toEqual([])
})

it('la lista usa «y» y el plan corto quita «de estudios»', () => {
  expect(lista(['A', 'B', 'C'])).toBe('A, B y C')
  expect(lista(['A'])).toBe('A')
  expect(planCorto('Plan de estudios 2026')).toBe('plan 2026')
})

it('el estado no lleva nota si no está aprobado, aunque llegue una', () => {
  expect(textoEstado({ estado: 'cursando', nota: 15 })).toBe('En curso')
})
