import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'

// `auth` lo pone RouterProvider en app.tsx cuando Clerk ya cargó.
// biome-ignore lint/style/noNonNullAssertion: patrón de TanStack Router para el contexto.
export const router = createRouter({ routeTree, context: { auth: undefined! } })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
