import { createFileRoute } from '@tanstack/react-router'
import { VerificacionDocumento } from '@/features/constancias/components/verificacion-documento'

// Pública y sin `beforeLoad`: la ve cualquiera, con o sin sesión; sin BarraSGA.
export const Route = createFileRoute('/verificar/$codigo')({
  component: Verificar,
})

function Verificar() {
  const { codigo } = Route.useParams()
  return (
    <main className="grid min-h-pantalla place-items-center bg-fondo p-4">
      <VerificacionDocumento codigo={codigo} />
    </main>
  )
}
