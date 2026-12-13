import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { PestanasRegistro } from '@/components/pestanas-registro'
import { montar } from './montar'

// Pestañas de NotasMovil.dc.html: solo se ven en el celular (ancho menor de 1024 px).
// La muestra pinta Calificaciones actual (`/`), con Asistencia como enlace y sin ruta
// (atenuada). La app enlaza a /calificaciones y /asistencia.
function Muestra() {
  return (
    <main className="flex max-w-sm flex-col gap-6 py-8">
      <PestanasRegistro calificaciones="/" asistencia="/asistencia" />
      <PestanasRegistro calificaciones="/" />
    </main>
  )
}

const raiz = createRootRoute({ component: Muestra })
const router = createRouter({
  routeTree: raiz.addChildren([
    createRoute({ getParentRoute: () => raiz, path: '/' }),
    createRoute({ getParentRoute: () => raiz, path: '/asistencia' }),
  ]),
  history: createMemoryHistory({ initialEntries: ['/'] }),
})

montar(<RouterProvider router={router} />)
