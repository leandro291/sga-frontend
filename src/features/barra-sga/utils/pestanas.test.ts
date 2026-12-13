import { describe, expect, it } from 'vitest'
import { CARPETAS, INICIO } from './catalogo'
import { abrir, anterior, cerrar } from './pestanas'

const [matricula, deudas] = CARPETAS.estudiante[0].ventanas

describe('pestañas', () => {
  it('abrir no repite', () => {
    const una = abrir([INICIO], matricula)
    expect(abrir(una, matricula)).toEqual([INICIO, matricula])
  })

  it('cerrar la activa vuelve a la anterior', () => {
    const tres = [INICIO, matricula, deudas]
    expect(anterior(tres, deudas.id)).toBe(matricula)
    expect(cerrar(tres, deudas.id)).toEqual([INICIO, matricula])
  })

  it('«Espacio de trabajo» no se cierra', () => {
    expect(cerrar([INICIO, matricula], INICIO.id)).toEqual([INICIO, matricula])
  })
})
