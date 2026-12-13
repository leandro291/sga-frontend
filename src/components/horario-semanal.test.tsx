import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { HorarioSemanal, type Sesion } from './horario-semanal'

const clase = (
  id: string,
  dia: number,
  inicio: string,
  fin: string,
): Sesion => ({
  id,
  dia,
  inicio,
  fin,
  tipo: 'T',
  curso: id,
  nombre: `Curso ${id}`,
  aula: 'Aula 302',
})

const LUNES = new Date(2026, 10, 30)
// Jueves 3 de diciembre, 10:00.
const AHORA = new Date(2026, 11, 3, 10, 0)

function montar(sesiones: Sesion[]) {
  render(<HorarioSemanal sesiones={sesiones} lunes={LUNES} ahora={AHORA} />)
}

it('dos clases que se pisan muestran «Cruce»', () => {
  montar([
    clase('ISEE501', 1, '08:00', '11:20'),
    clase('ISEE502', 1, '09:40', '11:20'),
    clase('ISEE503', 1, '13:50', '15:30'),
  ])
  // Grilla de escritorio; la lista del celular abre en hoy (jueves).
  expect(screen.getAllByText('Cruce')).toHaveLength(2)
})

it('la clase en curso muestra «Ahora»', () => {
  montar([
    clase('ISEE504', 4, '09:40', '13:00'),
    clase('ISEE505', 4, '13:50', '15:30'),
  ])
  expect(screen.getAllByText('Ahora')).toHaveLength(2)
  expect(
    screen.getAllByRole('button', { name: /Curso ISEE504.*en curso ahora/ }),
  ).toHaveLength(2)
})

it('el color no borra los 13 px de código, hora y marcas', () => {
  montar([
    clase('ISEE501', 1, '08:00', '11:20'),
    clase('ISEE502', 1, '09:40', '11:20'),
    clase('ISEE503', 4, '08:00', '09:40'),
    clase('ISEE504', 4, '09:40', '13:00'),
  ])
  // `selector` deja fuera la leyenda, que es un `li`.
  for (const texto of [
    /^\(T\) (ISEE|Teoría)/,
    /· Aula 302/,
    'Cruce',
    'Ahora',
    'Terminada',
  ])
    for (const elemento of screen.getAllByText(texto, { selector: 'span' }))
      expect(elemento).toHaveClass('text-13')
})

it('un día sin clases muestra «Sin clases este día»', () => {
  montar([clase('ISEE504', 4, '08:00', '09:40')])
  expect(screen.queryByText('Sin clases este día')).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /^Viernes 4/ }))
  expect(screen.getByText('Sin clases este día')).toBeInTheDocument()
})

it('sin lunes ni alElegir es una plantilla: sin fechas y sin botones', () => {
  render(
    <HorarioSemanal
      sesiones={[
        clase('ISEE501', 1, '08:00', '11:20'),
        clase('ISEE502', 1, '09:40', '11:20'),
      ]}
    />,
  )
  expect(screen.queryByText(/\d (nov|dic)/)).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /Curso ISEE501/ })).toBeNull()
  expect(
    screen.getAllByRole('article', { name: /Curso ISEE501/ }),
  ).toHaveLength(2)
  // Grilla y lista del celular, que abre en el primer día con clases.
  expect(screen.getAllByText('Cruce')).toHaveLength(4)
  expect(screen.getByRole('heading', { name: 'Lunes' })).toBeInTheDocument()
})
