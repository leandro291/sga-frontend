import type { Edicion } from '@/features/material-clase/api/use-cambiar-material'
import { MaterialSemanas } from '@/features/material-clase/components/material-semanas'
import { SelectorSeccion } from '@/features/material-clase/components/selector-seccion'
import { MATERIAL } from '@/features/material-clase/testing/material'
import { montar } from './montar'

// Las acciones no hacen nada: la muestra no tiene API.
const nada = async () => {}
const EDICION: Edicion = {
  subirArchivo: nada,
  subirSilabo: nada,
  agregarEnlace: nada,
  renombrar: nada,
  quitar: nada,
}

const { secciones, semana_actual, docente } = MATERIAL

montar(
  <main className="flex flex-col gap-6 p-8 max-lg:p-4">
    <h1 className="font-semibold text-20 text-marino">Material por semanas</h1>
    <h2 className="font-semibold text-16">Selector de sección</h2>
    <SelectorSeccion
      secciones={secciones}
      elegida={secciones[0].id}
      alElegir={() => {}}
    />
    <h2 className="font-semibold text-16">Editable (docente)</h2>
    <MaterialSemanas
      seccion={secciones[0]}
      semanaActual={semana_actual}
      docente={docente}
      edicion={EDICION}
    />
    <h2 className="font-semibold text-16">Solo lectura, sin sílabo</h2>
    <MaterialSemanas
      seccion={secciones[1]}
      semanaActual={semana_actual}
      docente={docente}
    />
  </main>,
)
