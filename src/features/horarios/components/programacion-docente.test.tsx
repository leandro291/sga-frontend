import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ALUMNOS, FECHA, HORA, SECCIONES } from '../testing/horario-docente'
import { ProgramacionDocente } from './programacion-docente'

afterEach(() => vi.unstubAllGlobals())

// Escritorio (grilla y panel) y celular (lista del día) están los dos en el DOM.
// Los accesos son enlaces de TanStack Router: van dentro de un router.
async function montar(alumnos?: Record<number, number>) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <ProgramacionDocente
          secciones={SECCIONES}
          alumnos={alumnos}
          fecha={FECHA}
          hora={HORA}
          rutas={{ notas: '/notas', material: '/material-clase' }}
        />
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('complementary')
}
const panel = () =>
  screen.getByRole('complementary', { name: 'Detalle de la clase' })

it('muestra la semana con año, «Ahora» y «Terminada», código y sección en la celda, y abre en la clase en curso', async () => {
  await montar(ALUMNOS)
  expect(
    screen.getByText('Semana del 30 de noviembre al 5 de diciembre de 2026'),
  ).toBeInTheDocument()
  // Una vez en la grilla y otra en la lista del celular, que abre en hoy.
  expect(screen.getAllByText('Ahora')).toHaveLength(2)
  expect(screen.getAllByText('Terminada')).toHaveLength(2)
  expect(screen.getAllByText('(P) ISEE504 · 02S').length).toBeGreaterThan(0)

  expect(panel()).toHaveTextContent('ISEE504 · (P) Práctica')
  expect(panel()).toHaveTextContent('Alumnos de la sección22')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('desde 1280 px, elegir una clase cambia el panel sin abrir la hoja', async () => {
  vi.stubGlobal('matchMedia', (consulta: string) => ({
    matches: consulta === '(min-width: 80rem)',
  }))
  await montar(ALUMNOS)
  fireEvent.click(
    screen.getByRole('button', { name: /^Física II, Laboratorio/ }),
  )

  expect(panel()).toHaveTextContent('ISEE302 · (L) Laboratorio')
  expect(panel()).toHaveTextContent('Grupo90G')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('por debajo, elegir una clase abre la hoja con sus accesos y «Cerrar» la cierra', async () => {
  await montar()
  fireEvent.click(screen.getByRole('button', { name: /^Física II, Teoría/ }))

  const dialogo = screen.getByRole('dialog', { name: 'Física II' })
  for (const detalle of [panel(), dialogo]) {
    expect(detalle).toHaveTextContent('Alumnos de la sección—')
    expect(
      within(detalle).getByRole('link', { name: 'Registro de Notas' }),
    ).toHaveAttribute('href', '/notas?seccion=3')
  }

  fireEvent.click(within(dialogo).getByRole('button', { name: 'Cerrar' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('«Lista» muestra las mismas clases, la semana vuelve con «Semana» y el detalle sigue', async () => {
  await montar(ALUMNOS)
  fireEvent.click(screen.getByRole('button', { name: 'Lista' }))
  const semana = screen.getByRole('region', { name: 'Horario de la semana' })
  const [, ...filas] = within(within(semana).getByRole('table')).getAllByRole(
    'row',
  )
  expect(filas).toHaveLength(6)
  expect(filas[0]).toHaveTextContent('(T) Mar 13:50 a 15:30')

  fireEvent.click(
    within(filas[5]).getByRole('button', { name: 'ISEE302 · Física II' }),
  )
  expect(panel()).toHaveTextContent('ISEE302 · (L) Laboratorio')
  fireEvent.click(screen.getByRole('button', { name: 'Semana' }))
  expect(within(semana).queryByRole('table')).not.toBeInTheDocument()
})
