import { createFileRoute } from '@tanstack/react-router'

// El contenido del espacio de trabajo llega con la 2.1 y la 5.1.
export const Route = createFileRoute('/_auth/')({
  component: () => (
    <h1 className="px-7.5 py-6 font-bold text-22 text-marino">
      Espacio de trabajo
    </h1>
  ),
})
