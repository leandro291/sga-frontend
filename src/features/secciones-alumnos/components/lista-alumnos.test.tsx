import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { ALEJANDRA, ALUMNOS } from '../testing/secciones'
import { ListaAlumnos } from './lista-alumnos'

// Tabla (escritorio) y tarjetas (celular) están las dos en el DOM; las filas son solo de la tabla.
const fila = (nombre: RegExp) => screen.getByRole('row', { name: nombre })
const buscar = (texto: string) =>
  fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar alumno' }), {
    target: { value: texto },
  })
const celdas = (f: HTMLElement) =>
  within(f)
    .getAllByRole('cell')
    .map((c) => c.textContent)

it('cada fila lleva U1 a U4, el promedio, las faltas y el % tal como llegan', () => {
  render(<ListaAlumnos alumnos={ALUMNOS.alumnos} />)
  expect(celdas(fila(/Quispe/))).toEqual([
    '3',
    '2415210318',
    'Quispe Huamán, Alejandra',
    '13',
    '8 (desaprobada)',
    '12',
    '—Sin registrar',
    '11',
    '2',
    '94 %',
  ])
  // La fila sin notas ni promedio.
  expect(celdas(fila(/Castillo/)).slice(3, 8)).toEqual(
    Array(5).fill('—Sin registrar'),
  )
  expect(screen.getByText('4 faltas', { exact: false })).toBeInTheDocument()
})

it('las notas bajo 11 van en peligro, las demás en nota-aprobada y las faltas en texto normal', () => {
  render(<ListaAlumnos alumnos={ALUMNOS.alumnos} />)
  const [, , , u1, u2] = within(fila(/Quispe/)).getAllByRole('cell')
  expect(within(u1).getByText('13')).toHaveClass('text-nota-aprobada')
  expect(within(u2).getByText('8')).toHaveClass('text-peligro')
  const faltas = within(fila(/Huamán Torres/)).getAllByRole('cell')[8]
  expect(faltas).toHaveTextContent('4')
  expect(faltas.innerHTML).not.toContain('text-peligro')
})

it('la tabla tiene cabeceras de columna y su región se enfoca con teclado', () => {
  render(<ListaAlumnos alumnos={ALUMNOS.alumnos} />)
  const cabeceras = screen.getAllByRole('columnheader')
  expect(cabeceras.map((c) => c.textContent)).toEqual([
    'N.º',
    'Código',
    'Apellidos y nombres',
    'U1',
    'U2',
    'U3',
    'U4',
    'Promedio parcial',
    'Faltas',
    'Asistencia',
  ])
  for (const c of cabeceras) expect(c).toHaveAttribute('scope', 'col')
  expect(
    screen.getByRole('region', { name: 'Tabla de alumnos' }),
  ).toHaveAttribute('tabindex', '0')
})

it('busca por nombre o código sin importar tildes y cuenta lo que queda', () => {
  render(<ListaAlumnos alumnos={ALUMNOS.alumnos} />)
  expect(screen.getByRole('status')).toHaveTextContent('3 alumnos')

  buscar('huaman')
  expect(screen.getByRole('status')).toHaveTextContent('2 de 3')
  expect(
    screen.queryByRole('row', { name: /Castillo/ }),
  ).not.toBeInTheDocument()
  // El N.º es la posición en la lista completa.
  expect(celdas(fila(/Quispe/))[0]).toBe('3')

  buscar('quispe')
  expect(screen.getByRole('status')).toHaveTextContent('1 de 3')

  buscar('2315')
  expect(fila(/Castillo/)).toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('1 de 3')
})

it('sin coincidencias dice qué no encontró y no deja tabla', () => {
  render(<ListaAlumnos alumnos={ALUMNOS.alumnos} />)
  buscar('zzz')
  expect(
    screen.getByText('Ningún alumno coincide con «zzz».'),
  ).toBeInTheDocument()
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('0 de 3')
})

it('una nota con decimales se ve tal cual, sin redondear', () => {
  const unidades = ALEJANDRA.unidades.map((u, i) =>
    i === 0 ? { ...u, nota: 10.6 } : u,
  )
  render(<ListaAlumnos alumnos={[{ ...ALEJANDRA, unidades }]} />)
  const u1 = within(fila(/Quispe/)).getAllByRole('cell')[3]
  expect(within(u1).getByText('10.6')).toHaveClass('text-peligro')
})

// Las tarjetas (celular) son los únicos `listitem`: la tabla usa `row`.
const tarjeta = (nombre: RegExp) =>
  screen
    .getAllByRole('listitem')
    .find((li) => nombre.test(li.textContent ?? '')) as HTMLElement
const lineaUnidades = (li: HTMLElement) => li.children[1]

it('la tarjeta del celular se lee «Promedio» completo: «Prom» se oculta y «Promedio» queda para lectores', () => {
  render(<ListaAlumnos alumnos={ALUMNOS.alumnos} />)
  const li = tarjeta(/Quispe/)
  expect(within(li).getByText('Prom')).toHaveAttribute('aria-hidden', 'true')
  expect(within(li).getByText('Promedio')).toHaveClass('sr-only')
})

it('la tarjeta del celular lleva el promedio junto al nombre, U1 a U4 debajo y los datos al final', () => {
  render(<ListaAlumnos alumnos={ALUMNOS.alumnos} />)
  const li = tarjeta(/Quispe/)
  expect(li.children[0]).toHaveTextContent(
    /^Quispe Huamán, AlejandraPromPromedio11$/,
  )
  expect(lineaUnidades(li)).toHaveClass('grid', 'grid-cols-4')
  expect(
    Array.from(lineaUnidades(li).children).map((u) => u.textContent),
  ).toEqual(['U1 13', 'U2 8 (desaprobada)', 'U3 12', 'U4 —Sin registrar'])
  expect(li.children[2]).toHaveTextContent(
    '2415210318 · 2 faltas · 94 % asistencia',
  )
  expect(li.children[2].innerHTML).not.toContain('text-peligro')
})

it('en la tarjeta una unidad en blanco va en gris y una desaprobada en peligro', () => {
  render(<ListaAlumnos alumnos={ALUMNOS.alumnos} />)
  const [u1, u2, , u4] = Array.from(
    lineaUnidades(tarjeta(/Quispe/)).children,
  ) as HTMLElement[]
  expect(within(u1).getByText('13')).toHaveClass('text-nota-aprobada')
  expect(within(u2).getByText('8')).toHaveClass('text-peligro')
  expect(within(u4).getByText('—')).toHaveClass('text-texto-2')
  expect(within(u4).getByText('Sin registrar')).toHaveClass('sr-only')
})
