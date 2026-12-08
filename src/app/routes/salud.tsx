import { createFileRoute } from '@tanstack/react-router'
import { EstadoSalud } from '@/features/salud/components/estado-salud'

export const Route = createFileRoute('/salud')({
  component: () => (
    <main>
      <EstadoSalud />
    </main>
  ),
})
