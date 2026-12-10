import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { INICIO } from '../testing/inicio'
import { MisSecciones, type RutasDocente } from './mis-secciones'

const { secciones } = INICIO

// Los enlaces son de TanStack Router: se monta dentro de un router de una sola ruta.
async function pintar(lista = secciones, rutas: RutasDocente = {}) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <MisSecciones secciones={lista} rutas={rutas} />,
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('heading', { level: 2 })
}
// Tabla (escritorio) y tarjetas (celular) están las dos en el DOM; las separa el CSS.
const tabla = () => screen.getByRole('table')

it('secciones: una fila por sección, con sus días', async () => {
  await pintar()
  const filas = within(tabla()).getAllByRole('row')
  expect(filas).toHaveLength(4)
  expect(filas[1]).toHaveTextContent('Física II03SVie')
  expect(filas[2]).toHaveTextContent('Sistemas Digitales01SMar, Mié')
  expect(filas[3]).toHaveTextContent('Sistemas Digitales02SJue')
})

it('secciones: con ruta el acceso es un enlace; sin ella, texto sin enlace', async () => {
  await pintar(secciones, { material: '/horario' })
  const enlaces = within(tabla()).getAllByRole('link')
  expect(enlaces).toHaveLength(3)
  expect(enlaces[0]).toHaveAccessibleName('Material de Física II 03S')
  expect(enlaces[0]).toHaveAttribute('href', '/horario')
  // La cabecera y las 3 filas dicen «Notas», pero ninguna es un enlace.
  expect(within(tabla()).getAllByText('Notas')).toHaveLength(4)
  expect(within(tabla()).queryByRole('link', { name: /Notas/ })).toBeNull()
  expect(within(tabla()).queryByRole('link', { name: /Asistencia/ })).toBeNull()
})

it('secciones: en el celular, una tarjeta por sección', async () => {
  await pintar()
  expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3)
  expect(screen.getByText('Sección 02S · Jue')).toBeInTheDocument()
})

it('secciones: sin secciones, el vacío', async () => {
  await pintar([])
  expect(screen.getByText('No tienes secciones este periodo.')).toBeVisible()
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
})
