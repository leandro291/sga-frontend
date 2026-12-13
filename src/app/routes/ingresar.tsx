import { createFileRoute, redirect } from '@tanstack/react-router'
import { FormularioIngreso } from '@/features/auth/components/formulario-ingreso'
import { PortadaIngreso } from '@/features/auth/components/portada-ingreso'
import {
  AVISOS_GOOGLE,
  type AvisoGoogle,
} from '@/features/auth/utils/errores-ingreso'

export const Route = createFileRoute('/ingresar')({
  validateSearch: (search): { google?: AvisoGoogle } =>
    search.google === 'sin-acceso' || search.google === 'error'
      ? { google: search.google }
      : {},
  beforeLoad: ({ context }) => {
    if (context.auth.isSignedIn) throw redirect({ to: '/' })
  },
  component: Ingresar,
})

function Ingresar() {
  const { google } = Route.useSearch()
  return (
    <PortadaIngreso>
      <FormularioIngreso aviso={google && AVISOS_GOOGLE[google]} />
    </PortadaIngreso>
  )
}
