import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { BandaVentana, BarraTitulo } from './banda-ventana'

// `Link` necesita un router: uno de memoria propio, como la muestra.
async function montar(contenido: ReactNode) {
  const raiz = createRootRoute({ component: () => contenido })
  const inicio = createRoute({ getParentRoute: () => raiz, path: '/' })
  const router = createRouter({
    routeTree: raiz.addChildren([inicio]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('heading', { level: 1 })
}

it('la banda tiene el h1 y el estado', async () => {
  await montar(
    <BandaVentana
      carpeta="Gestión Educativa"
      titulo="Matrícula · 2027A - Quispe Huamán"
      estado={{ tono: 'borrador', texto: 'Borrador' }}
    />,
  )
  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Matrícula · 2027A - Quispe Huamán',
    }),
  ).toBeInTheDocument()
  expect(screen.getByText('Borrador')).toBeInTheDocument()
})

it('sin volver lleva al inicio y la acción llama a alPulsar', async () => {
  const alPulsar = vi.fn()
  await montar(
    <BarraTitulo
      titulo="Plan Académico"
      accion={{ texto: 'Imprimir plan', alPulsar }}
    />,
  )
  expect(
    screen.getByRole('link', { name: 'Volver al espacio de trabajo' }),
  ).toHaveAttribute('href', '/')
  fireEvent.click(screen.getByRole('button', { name: 'Imprimir plan' }))
  expect(alPulsar).toHaveBeenCalledOnce()
})
