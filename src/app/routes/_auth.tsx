import { useClerk } from '@clerk/react'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { useYo } from '@/features/auth/api/use-yo'
import { PuertaAcceso } from '@/features/auth/components/puerta-acceso'
import { BarraSGA } from '@/features/barra-sga/components/barra-sga'

function Armazon() {
  const { data } = useYo()
  const { signOut } = useClerk()
  return (
    <PuertaAcceso>
      {data && <BarraSGA persona={data} alCerrarSesion={() => signOut()} />}
      <main id="contenido" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
    </PuertaAcceso>
  )
}

export const Route = createFileRoute('/_auth')({
  beforeLoad: ({ context }) => {
    if (!context.auth.isSignedIn) throw redirect({ to: '/ingresar' })
  },
  component: Armazon,
})
