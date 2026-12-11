import { SignIn } from '@clerk/react'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { PortadaIngreso } from '@/features/auth/components/portada-ingreso'

export const Route = createFileRoute('/ingresar')({
  beforeLoad: ({ context }) => {
    if (context.auth.isSignedIn) throw redirect({ to: '/' })
  },
  component: () => (
    <PortadaIngreso>
      <SignIn />
    </PortadaIngreso>
  ),
})
