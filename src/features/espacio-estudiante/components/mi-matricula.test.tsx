import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { INICIO, SIGUIENTE } from '../testing/inicio'
import { MiMatricula } from './mi-matricula'

// El enlace es de TanStack Router: se monta dentro de un router de una sola ruta.
async function pintar(props: Partial<Parameters<typeof MiMatricula>[0]> = {}) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <MiMatricula
          periodo={INICIO.periodo}
          matricula={INICIO.matricula}
          deudaPendiente={INICIO.deuda_pendiente}
          siguiente={INICIO.siguiente}
          {...props}
        />
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('heading', { level: 2 })
}

it('mi matrícula: chip, filas, deuda pendiente y enlace a preparar', async () => {
  await pintar()
  expect(
    screen.getByRole('heading', { name: 'Mi matrícula 2026B' }),
  ).toBeInTheDocument()
  expect(screen.getByText('Completado')).toBeInTheDocument()
  expect(screen.getByText('5 matriculados · Regular')).toBeInTheDocument()
  expect(screen.getByText('52-1041877')).toBeInTheDocument()
  expect(screen.getByText('Pendiente')).toHaveClass('text-peligro')
  const enlace = screen.getByRole('link', {
    name: /^Preparar matrícula 2027A/,
  })
  expect(enlace).toHaveAttribute('href', '/matricula')
  expect(enlace).toHaveTextContent('Del 15 al 26 de marzo de 2027')
})

it('mi matrícula: sin deuda dice «Al día»; con la siguiente completada, «Ver»', async () => {
  await pintar({
    deudaPendiente: false,
    siguiente: { ...SIGUIENTE, estado: 'completado' },
  })
  expect(screen.getByText('Al día')).toHaveClass('text-exito')
  expect(
    screen.getByRole('link', { name: /^Ver matrícula 2027A/ }),
  ).toBeInTheDocument()
})

it('mi matrícula: sin matrícula, el texto vacío', async () => {
  await pintar({ matricula: null })
  expect(
    screen.getByText('No tienes matrícula en este periodo.'),
  ).toBeInTheDocument()
  expect(screen.queryByText('Completado')).not.toBeInTheDocument()
})
