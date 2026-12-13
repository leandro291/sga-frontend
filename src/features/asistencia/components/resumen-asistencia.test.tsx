import { fireEvent, render, screen, within } from '@testing-library/react'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { ASISTENCIA } from '../testing/asistencia'
import { ResumenAsistencia } from './resumen-asistencia'

// Escritorio (tabla) y celular (tarjetas) están los dos en el DOM; los separa el CSS.
function Pantalla() {
  const [elegida, setElegida] = useState('ISEE503')
  return (
    <ResumenAsistencia
      secciones={ASISTENCIA.secciones}
      semanaActual={ASISTENCIA.semana_actual}
      elegida={elegida}
      alElegir={setElegida}
    />
  )
}

const fila = (curso: string) =>
  screen.getByRole('row', { name: new RegExp(curso) })

it('la tabla trae sesiones, A, T, F, J y el % del servidor; elegir una fila cambia el curso marcado', () => {
  render(<Pantalla />)
  expect(
    screen.getByRole('heading', { name: 'Mis secciones · semana 14 de 16' }),
  ).toBeInTheDocument()
  const celdas = (curso: string) =>
    within(fila(curso))
      .getAllByRole('cell')
      .map((c) => c.textContent)
  // Curso · Sección · Sesiones · A · T · F · J · %
  expect(celdas('ISEE503')).toEqual([
    'ISEE503 · Programación Web II',
    '01S',
    '32',
    '25',
    '1',
    '1',
    '0',
    '97 %',
  ])
  expect(celdas('ISEE504').at(-1)).toBe('59 %')

  const boton = (curso: string) => within(fila(curso)).getByRole('button')
  const marca = (curso: string) => boton(curso).getAttribute('aria-current')
  expect([marca('ISEE503'), marca('ISEE504')]).toEqual(['true', 'false'])
  const digitales = boton('ISEE504')
  digitales.focus()
  fireEvent.click(digitales)
  expect([marca('ISEE503'), marca('ISEE504')]).toEqual(['false', 'true'])
  // Es el mismo botón: el foco no se pierde al elegir.
  expect(digitales).toHaveFocus()
})

it('en el celular, una tarjeta por curso con faltas, A · T · F · J y su cuadrícula', () => {
  render(<Pantalla />)
  const web = screen.getByRole('article', { name: 'Programación Web II' })
  expect(web).toHaveTextContent('ISEE503 · 97 % de asistencia')
  expect(web).toHaveTextContent('1 falta')
  expect(web).toHaveTextContent(
    'Asistió 25, tardanza 1, falta 1, justificada 0',
  )
  // La ventana del celular son 6 semanas (9 a 14) y se mueve para todas las tarjetas.
  expect(screen.getAllByText('Semanas 9 a 14')).toHaveLength(1)
  expect(
    within(web).getByRole('img', { name: 'Semana 11, Mié 11 nov: falta' }),
  ).toBeInTheDocument()
  expect(
    within(web).queryByRole('img', { name: /^Semana 8,/ }),
  ).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Semanas anteriores' }))
  expect(within(web).getAllByRole('img', { name: /^Semana 8,/ })).toHaveLength(
    2,
  )
  expect(
    within(
      screen.getByRole('article', { name: 'Sistemas Digitales' }),
    ).getByText('13 faltas'),
  ).toBeInTheDocument()
})

it('el curso inhabilitado lleva el chip «Inhabilitado» en la tabla y en su tarjeta, y el otro no', () => {
  render(<Pantalla />)
  expect(within(fila('ISEE504')).getByText('Inhabilitado')).toBeInTheDocument()
  expect(
    within(
      screen.getByRole('article', { name: 'Sistemas Digitales' }),
    ).getByText('Inhabilitado'),
  ).toBeInTheDocument()
  expect(within(fila('ISEE503')).queryByText('Inhabilitado')).toBeNull()
  expect(
    within(
      screen.getByRole('article', { name: 'Programación Web II' }),
    ).queryByText('Inhabilitado'),
  ).toBeNull()
})
