import { useClerk } from '@clerk/react'
import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { useYo } from '@/features/auth/api/use-yo'
import { PuertaAcceso } from '@/features/auth/components/puerta-acceso'
import { BarraSGA } from '@/features/barra-sga/components/barra-sga'
import { rolDe } from '@/features/barra-sga/utils/catalogo'
import { useDeuda } from '@/features/deudas-pagos/api/use-deuda'

function Armazon() {
  const { data } = useYo()
  const { signOut } = useClerk()
  // Solo el estudiante: a un docente el endpoint le da 403.
  const { data: deuda } = useDeuda({
    activa: !!data && rolDe(data.roles) === 'estudiante',
  })
  return (
    <PuertaAcceso>
      {data && (
        <BarraSGA
          persona={data}
          alCerrarSesion={() => signOut()}
          conDeuda={deuda?.deuda_pendiente}
        />
      )}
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
