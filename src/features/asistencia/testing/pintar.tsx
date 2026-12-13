import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render } from '@testing-library/react'
import type { ReactNode } from 'react'

/** Los enlaces son de TanStack Router: se monta dentro de un router de una sola ruta (se espera con `findBy…`). */
export function pintar(contenido: ReactNode, ruta = '/') {
  const router = createRouter({
    routeTree: createRootRoute({ component: () => contenido }),
    history: createMemoryHistory({ initialEntries: [ruta] }),
  })
  render(<RouterProvider router={router} />)
}
