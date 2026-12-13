import { expect, it } from 'vitest'
import { AHORA, PROGRAMADA, REGISTRADA, SESIONES } from '../testing/asistencia'
import {
  destinoDe,
  estadoDe,
  horaLima,
  sesionInicial,
  textoTipo,
} from './sesiones'

const pendiente = { ...AHORA, semana: 12, ahora: false }

it('sesión inicial: la de ahora, la pendiente, la última registrada o la primera', () => {
  expect(sesionInicial([pendiente, ...SESIONES])).toBe(AHORA)
  expect(sesionInicial([REGISTRADA, pendiente, PROGRAMADA])).toBe(pendiente)
  const ultima = { ...REGISTRADA, semana: 14 }
  expect(sesionInicial([REGISTRADA, ultima, PROGRAMADA])).toBe(ultima)
  expect(sesionInicial([PROGRAMADA])).toBe(PROGRAMADA)
  expect(destinoDe([REGISTRADA, PROGRAMADA])).toBeUndefined()
})

it('estado: registrada gana a «En curso»', () => {
  expect(estadoDe(AHORA).texto).toBe('En curso')
  expect(estadoDe(pendiente).texto).toBe('Pendiente')
  expect(estadoDe({ ...REGISTRADA, ahora: true }).texto).toBe('Registrada')
  expect(estadoDe(PROGRAMADA).texto).toBe('Programada')
})

it('textos: el grupo del bloque y la hora de Lima', () => {
  expect(textoTipo(PROGRAMADA)).toBe('(L) Laboratorio · Grupo 90G')
  expect(textoTipo(AHORA)).toBe('(T) Teoría')
  expect(horaLima('2026-11-26T04:05:00Z')).toBe('23:05')
})
