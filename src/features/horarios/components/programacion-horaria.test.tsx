import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { CURSOS, FECHA, HORA } from '../testing/horario'
import { ProgramacionHoraria } from './programacion-horaria'

// Escritorio (grilla y panel) y celular (lista del día) están los dos en el DOM.
const montar = () =>
  render(<ProgramacionHoraria cursos={CURSOS} fecha={FECHA} hora={HORA} />)
const panel = () =>
  screen.getByRole('complementary', { name: 'Detalle de la clase' })

it('muestra la semana actual con «Ahora» y «Terminada», y abre en la clase en curso', () => {
  montar()
  expect(
    screen.getByText('Semana del 30 de noviembre al 5 de diciembre de 2026'),
  ).toBeInTheDocument()
  // Una vez en la grilla y otra en la lista del celular, que abre en hoy.
  expect(screen.getAllByText('Ahora')).toHaveLength(2)
  expect(screen.getAllByText('Terminada')).toHaveLength(2)

  expect(panel()).toHaveTextContent('ISEE504 · (P) Práctica')
  expect(panel()).toHaveTextContent('(P) Jue 09:40 a 13:00')
  expect(panel()).toHaveTextContent('(T) Jue 08:00 a 09:40 · Aula 302')
  expect(within(panel()).getByText('Sin enlace')).toBeInTheDocument()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('elegir una clase cambia el detalle y en el celular abre la hoja', () => {
  montar()
  fireEvent.click(screen.getByRole('button', { name: /^Programación Web II/ }))

  const hoja = screen.getByRole('dialog', { name: 'Programación Web II' })
  for (const detalle of [panel(), hoja]) {
    expect(detalle).toHaveTextContent('ISEE503 · (L) Laboratorio')
    expect(detalle).toHaveTextContent('Lab. de Cómputo 2 · 90G')
    const aula = within(detalle).getByRole('link', {
      name: 'Entrar al aula virtual',
    })
    expect(aula).toHaveAttribute('href', 'https://meet.google.com/abc-defg-hij')
    expect(aula).toHaveAttribute('target', '_blank')
  }

  fireEvent.click(within(hoja).getByRole('button', { name: 'Cerrar' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('cambia a «Lista», con las mismas clases por día y hora, y el detalle sigue', () => {
  montar()
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Lista' }))
  expect(screen.getByRole('button', { name: 'Lista' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )

  const [, ...filas] = within(screen.getByRole('table')).getAllByRole('row')
  expect(filas).toHaveLength(3)
  expect(filas[0]).toHaveTextContent(
    'ISEE503 · Programación Web II01S90G(L) Mié 08:00 a 11:20Lab. de Cómputo 2Ing. Rosa Huamaní',
  )
  expect(filas[1]).toHaveTextContent('(T) Jue 08:00 a 09:40')
  expect(filas[2]).toHaveTextContent('(P) Jue 09:40 a 13:00')

  fireEvent.click(
    within(filas[0]).getByRole('button', {
      name: 'ISEE503 · Programación Web II',
    }),
  )
  expect(panel()).toHaveTextContent('ISEE503 · (L) Laboratorio')
})
