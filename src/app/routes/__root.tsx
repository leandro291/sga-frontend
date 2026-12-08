import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'

export interface ContextoRouter {
  auth: { isSignedIn: boolean }
}

export const Route = createRootRouteWithContext<ContextoRouter>()({
  component: () => (
    <main>
      <Outlet />
    </main>
  ),
})
