import { SignIn } from '@clerk/react'
import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/ingresar')({
  beforeLoad: ({ context }) => {
    if (context.auth.isSignedIn) throw redirect({ to: '/' })
  },
  component: () => (
    <section className="grid min-h-dvh place-items-center p-6">
      <SignIn />
    </section>
  ),
})
