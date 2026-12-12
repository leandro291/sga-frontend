import { fireEvent, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { DIGITALES, PROGRAMACION } from '../testing/asistencia'
import { pintar } from '../testing/pintar'
import { DetalleSemanas } from './rejilla-semanas'

const flecha = (name: string) => screen.getByRole('button', { name })

it('abre con la semana actual de última; cada celda se lee entera; el grupo y el material se nombran', async () => {
  pintar(<DetalleSemanas seccion={PROGRAMACION} semanaActual={14} />)
  expect(await screen.findByText('Semanas 7 a 14')).toBeInTheDocument()
  expect(
    screen.getByRole('heading', {
      name: 'Asistencia por semana · ISEE503 Programación Web II',
    }),
  ).toBeInTheDocument()
  expect(screen.getByText(/\(P\) Mié 08:00 a 09:40 · Grupo 02P/)).toBeVisible()
  expect(
    screen.getByRole('link', {
      name: 'Sílabo y material de Programación Web II',
    }),
  ).toHaveAttribute('href', '/material?curso=ISEE503')

  // Teoría lunes: tardanza en la 7; la práctica, falta en la 11 y la clase de ahora en la 14.
  expect(
    screen.getByRole('img', { name: 'Semana 7, Lun 12 oct: tardanza' }),
  ).toHaveTextContent('T')
  expect(
    screen.getByRole('img', { name: 'Semana 11, Mié 11 nov: falta' }),
  ).toHaveTextContent('F')
  const ahora = screen.getByRole('img', {
    name: 'Semana 14, Mié 2 dic: clase en curso, aún sin registrar',
  })
  expect(ahora).toHaveTextContent('Ahora')
  // La semana 6 y la 15 caen fuera de la ventana.
  expect(screen.queryByRole('img', { name: /^Semana 6,/ })).toBeNull()
  expect(screen.queryByRole('img', { name: /^Semana 15,/ })).toBeNull()
})

it('‹ y › mueven la ventana y se desactivan en los extremos; una semana sin marca lo dice', async () => {
  pintar(<DetalleSemanas seccion={DIGITALES} semanaActual={14} />)
  await screen.findByText('Semanas 7 a 14')
  expect(flecha('Semanas siguientes')).toHaveAttribute('aria-disabled', 'false')

  fireEvent.click(flecha('Semanas anteriores'))
  expect(screen.getByText('Semanas 1 a 8')).toBeInTheDocument()
  expect(flecha('Semanas anteriores')).toHaveAttribute('aria-disabled', 'true')
  fireEvent.click(flecha('Semanas anteriores'))
  expect(screen.getByText('Semanas 1 a 8')).toBeInTheDocument()

  fireEvent.click(flecha('Semanas siguientes'))
  expect(screen.getByText('Semanas 9 a 16')).toBeInTheDocument()
  expect(flecha('Semanas siguientes')).toHaveAttribute('aria-disabled', 'true')
  expect(screen.getAllByRole('img', { name: /sin registrar$/ })).toHaveLength(4)
  expect(
    within(screen.getByRole('list', { name: 'Leyenda' })).getAllByRole(
      'listitem',
    ),
  ).toHaveLength(5)
})

it('una clase en curso con marca ya puesta conserva la marca y dice que está en curso', async () => {
  const [teoria] = PROGRAMACION.bloques
  const semanas = teoria.semanas.map((s) =>
    s.semana === 14 ? { ...s, marca: 'F' as const, ahora: true } : s,
  )
  pintar(
    <DetalleSemanas
      seccion={{ ...PROGRAMACION, bloques: [{ ...teoria, semanas }] }}
      semanaActual={14}
    />,
  )
  expect(
    await screen.findByRole('img', {
      name: /^Semana 14, .*: falta, clase en curso$/,
    }),
  ).toHaveTextContent('F')
})
