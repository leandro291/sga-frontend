import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import {
  BandaVentana,
  BarraTitulo,
  BotonBanda,
  EnlaceBanda,
  TextoBanda,
} from '@/components/banda-ventana'
import { montar } from './montar'

// Banda de matricula.html (muestras/lienzo) y barras de MatriculaMovil, HorarioMovil,
// AvanceMovil y DeudasPagosMovil.
function Muestra() {
  return (
    <main className="flex flex-col gap-6 py-8">
      <BandaVentana
        carpeta="Gestión Educativa"
        titulo="Matrícula"
        contexto="2027A"
        estado={{ tono: 'borrador', texto: 'Borrador' }}
      >
        <BotonBanda variante="resalte">Matricular</BotonBanda>
        <BotonBanda aria-disabled>Imprimir constancia</BotonBanda>
      </BandaVentana>
      {/* Sin botones: la banda mide lo mismo (60 px). */}
      <BandaVentana carpeta="Gestión Educativa" titulo="Material de clase" />
      <BandaVentana
        carpeta="Carga académica"
        titulo="Secciones y alumnos"
        contexto="2026B"
      >
        <TextoBanda>3 secciones · 96 alumnos</TextoBanda>
        <EnlaceBanda to="/">Volver</EnlaceBanda>
      </BandaVentana>
      <BarraTitulo
        titulo="Matrícula · 2027A"
        estado={{ tono: 'borrador', texto: 'Borrador' }}
        pie={
          <button type="button" className="h-11 w-full rounded-lg border">
            Imprimir constancia
          </button>
        }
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
