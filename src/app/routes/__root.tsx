import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'

export interface ContextoRouter {
  auth: { isSignedIn: boolean }
}

// Sin <main> aquí: cada ruta pinta el suyo y `_auth` pone la barra encima.
export const Route = createRootRouteWithContext<ContextoRouter>()({
  component: Outlet,
})
