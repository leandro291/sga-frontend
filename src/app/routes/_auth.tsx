import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { PuertaAcceso } from '@/features/auth/components/puerta-acceso'

export const Route = createFileRoute('/_auth')({
  beforeLoad: ({ context }) => {
    if (!context.auth.isSignedIn) throw redirect({ to: '/ingresar' })
  },
  component: () => (
    <PuertaAcceso>
      <Outlet />
    </PuertaAcceso>
  ),
})
