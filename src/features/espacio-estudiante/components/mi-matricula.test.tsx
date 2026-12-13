import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { cleanup, render, screen } from '@testing-library/react'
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
          imprimir={({ periodo, numero }) => (
            <button type="button">
              Imprimir {periodo} {numero}
            </button>
          )}
          {...props}
        />
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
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

it('mi matrícula: «Imprimir constancia» solo con la matrícula completada', async () => {
  await pintar()
  expect(
    screen.getByRole('button', { name: 'Imprimir 2026B 52-1041877' }),
  ).toBeInTheDocument()
  cleanup()
  await pintar({
    matricula: {
      numero: '52-1041877',
      cursos: 5,
      plan: 'Plan de estudios 2023',
      estado: 'borrador',
    },
  })
  expect(
    screen.queryByRole('button', { name: /^Imprimir/ }),
  ).not.toBeInTheDocument()
  cleanup()
  await pintar({ matricula: null })
  expect(
    screen.queryByRole('button', { name: /^Imprimir/ }),
  ).not.toBeInTheDocument()
})

it('mi matrícula: sin matrícula y sin deuda, el texto vacío', async () => {
  await pintar({ matricula: null, deudaPendiente: false })
  expect(
    screen.getByText('No tienes matrícula en este periodo.'),
  ).toBeInTheDocument()
  expect(screen.queryByText('Completado')).not.toBeInTheDocument()
  expect(
    screen.queryByRole('link', { name: 'Ir a Deudas y pagos' }),
  ).not.toBeInTheDocument()
})

it('mi matrícula: sin matrícula y con deuda, el aviso y el enlace a Deudas', async () => {
  await pintar({ matricula: null, deudaPendiente: true })
  const aviso = screen.getByText(
    'Tienes pendiente el derecho de matrícula (S/ 120.00). Págalo para matricularte en 2027A.',
  )
  expect(aviso).toHaveClass('text-peligro')
  expect(
    screen.queryByText('No tienes matrícula en este periodo.'),
  ).not.toBeInTheDocument()
  expect(
    screen.getByRole('link', { name: 'Ir a Deudas y pagos' }),
  ).toHaveAttribute('href', '/deudas')
})

it('mi matrícula: con deuda y sin siguiente periodo, no nombra periodo', async () => {
  await pintar({ matricula: null, deudaPendiente: true, siguiente: null })
  expect(
    screen.getByText(
      'Tienes pendiente el derecho de matrícula (S/ 120.00). Págalo para matricularte.',
    ),
  ).toHaveClass('text-peligro')
  expect(
    screen.queryByRole('link', { name: /matrícula 2027A/ }),
  ).not.toBeInTheDocument()
})
