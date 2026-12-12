import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { SECCIONES } from '../testing/horario-docente'
import {
  type ClaseDocente,
  DetalleClaseDocente,
  type RutasClase,
} from './detalle-clase-docente'

const clase = (iseccion: number, ibloque: number): ClaseDocente => ({
  id: 'x',
  seccion: SECCIONES[iseccion],
  bloque: SECCIONES[iseccion].bloques[ibloque],
})

async function montar(
  c: ClaseDocente,
  rutas: RutasClase,
  alumnos: number | undefined,
) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <DetalleClaseDocente clase={c} alumnos={alumnos} rutas={rutas} />
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByText('Horario')
}

it('con enlace sale «Entrar al aula virtual» y con el grupo y los alumnos de la sección', async () => {
  await montar(clase(2, 1), {}, 22)
  const aula = screen.getByRole('link', { name: 'Entrar al aula virtual' })
  expect(aula).toHaveAttribute('href', 'https://meet.google.com/abc-defg-hij')
  expect(aula).toHaveAttribute('rel', 'noopener noreferrer')
  expect(
    screen.getByText('Alumnos de la sección').nextSibling,
  ).toHaveTextContent('22')
  expect(screen.getByText('Grupo').nextSibling).toHaveTextContent('—')
  expect(
    screen.getByText('(T) Jue 08:00 a 09:40 · Aula 302'),
  ).toBeInTheDocument()
})

it('sin enlace sale «Sin enlace», el grupo del bloque y «—» si no llegó el conteo', async () => {
  await montar(clase(0, 1), {}, undefined)
  expect(screen.getByText('Sin enlace')).toBeInTheDocument()
  expect(screen.getByText('Grupo').nextSibling).toHaveTextContent('90G')
  expect(
    screen.getByText('Alumnos de la sección').nextSibling,
  ).toHaveTextContent('—')
  expect(
    screen.getByText('(L) Vie 11:20 a 13:00 · Lab. de Física 1 · 90G'),
  ).toBeInTheDocument()
})

it('los accesos con ruta abren la sección elegida y sin ruta quedan atenuados', async () => {
  await montar(
    clase(2, 0),
    { notas: '/notas', material: '/material-clase' },
    22,
  )
  expect(
    screen.getByRole('link', { name: 'Registro de Notas' }),
  ).toHaveAttribute('href', '/notas?seccion=2')
  expect(
    screen.getByRole('link', { name: 'Material de clase' }),
  ).toHaveAttribute('href', '/material-clase?seccion=2')
  expect(screen.queryByRole('link', { name: /Tomar asistencia/ })).toBeNull()
  expect(
    screen.getByText('Tomar asistencia', { exact: false }),
  ).toHaveTextContent('Disponible pronto')
})
