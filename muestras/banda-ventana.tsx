import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { BandaVentana, BarraTitulo } from '@/components/banda-ventana'
import { montar } from './montar'

const boton =
  'h-10 rounded-md border px-4.5 font-semibold text-15 focus-visible:outline-2 focus-visible:outline-fondo focus-visible:outline-offset-2'

// Banda de Matricula.dc.html y barras de MatriculaMovil, HorarioMovil,
// AvanceMovil y DeudasPagosMovil.
function Muestra() {
  return (
    <main className="flex flex-col gap-6 py-8">
      <BandaVentana
        carpeta="Gestión Educativa"
        titulo="Matrícula · 2027A - Quispe Huamán"
        estado={{ tono: 'borrador', texto: 'Borrador' }}
      >
        <button
          type="button"
          className={`${boton} border-sobre-marino-tenue text-fondo`}
        >
          Completar matrícula
        </button>
        <button
          type="button"
          disabled
          className={`${boton} border-marino-2 text-sobre-marino-tenue`}
        >
          Imprimir constancia
        </button>
      </BandaVentana>
      <BarraTitulo
        titulo="Matrícula · 2027A"
        estado={{ tono: 'borrador', texto: 'Borrador' }}
      />
      <BarraTitulo titulo="Programación Horaria" derecha="2026B" />
      <BarraTitulo
        titulo="Plan Académico"
        accion={{ texto: 'Imprimir plan', alPulsar: () => window.print() }}
      />
      {/* Matrícula aún no tiene ruta: la muestra vuelve al inicio. */}
      <BarraTitulo
        titulo="Deudas y pagos"
        volver="/"
        volverEtiqueta="Volver a Matrícula"
      />
    </main>
  )
}

const raiz = createRootRoute({ component: Muestra })
const router = createRouter({
  routeTree: raiz.addChildren([
    createRoute({ getParentRoute: () => raiz, path: '/' }),
  ]),
  history: createMemoryHistory({ initialEntries: ['/'] }),
})

montar(<RouterProvider router={router} />)
