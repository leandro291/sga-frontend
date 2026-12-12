import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { AHORA, PROGRAMADA, REGISTRADA, SESIONES } from '../testing/asistencia'
import { claveDe, type Sesion } from '../utils/sesiones'
import { PanelSesiones } from './panel-sesiones'

function Prueba({ sesiones }: { sesiones: Sesion[] }) {
  const [clave, setClave] = useState(claveDe(AHORA))
  const actual = sesiones.find((s) => claveDe(s) === clave) ?? sesiones[0]
  return (
    <PanelSesiones sesiones={sesiones} actual={actual} alElegir={setClave} />
  )
}

const boton = (name: string | RegExp) => screen.getByRole('button', { name })
const celda = (name: RegExp) => boton(name)

it('anterior, siguiente y «Ir a la clase de ahora» cambian la sesión; los extremos quedan fuera de uso', () => {
  render(<Prueba sesiones={SESIONES} />)
  expect(celda(/Semana 14, \(T\) Teoría/)).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  expect(boton('Ir a la clase de ahora')).toHaveAttribute(
    'aria-disabled',
    'true',
  )

  fireEvent.click(boton('Sesión siguiente'))
  expect(celda(/Grupo 90G/)).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getAllByText(/Grupo 90G/).length).toBeGreaterThan(0)
  expect(boton('Sesión siguiente')).toHaveAttribute('aria-disabled', 'true')

  // El «Hoy» del celular no se desmonta al pulsarlo: el foco no cae en `body`.
  const hoy = boton('Hoy: ir a la clase de ahora')
  expect(hoy).toHaveTextContent('Hoy')
  hoy.focus()
  fireEvent.click(hoy)
  expect(hoy).toHaveFocus()
  expect(hoy).toHaveAttribute('aria-disabled', 'true')
  expect(celda(/Semana 14, \(T\) Teoría/)).toHaveAttribute(
    'aria-pressed',
    'true',
  )

  fireEvent.click(boton('Sesión anterior'))
  expect(celda(/Semana 13/)).toHaveAttribute('aria-pressed', 'true')
  expect(boton('Sesión anterior')).toHaveAttribute('aria-disabled', 'true')
})

it('cada sesión de la rejilla dice su estado y sin clase de ahora va a la pendiente', () => {
  render(
    <Prueba sesiones={[REGISTRADA, { ...AHORA, ahora: false }, PROGRAMADA]} />,
  )
  expect(boton(/Semana 13.*: registrada/)).toBeInTheDocument()
  expect(boton(/Semana 14, \(T\).*: pendiente/)).toBeInTheDocument()
  expect(boton(/Grupo 90G.*: programada/)).toBeInTheDocument()
  expect(boton('Ir a la sesión pendiente')).toBeInTheDocument()
  expect(screen.getByText('Sem. 16')).toBeInTheDocument()
})
