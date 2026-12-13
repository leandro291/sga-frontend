import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { PortadaIngreso } from '@/features/auth/components/portada-ingreso'
import { VueltaGoogle } from '@/features/auth/components/vuelta-google'

// Sin `beforeLoad`: aquí la sesión aún se está creando.
export const Route = createFileRoute('/ingresar_/vuelta')({
  component: Vuelta,
})

function Vuelta() {
  const navigate = useNavigate()
  return (
    <PortadaIngreso>
      <VueltaGoogle
        alIngresar={(google) =>
          navigate({ to: '/ingresar', search: { google }, replace: true })
        }
      />
    </PortadaIngreso>
  )
}
