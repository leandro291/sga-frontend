import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { BandaVentana, BarraTitulo } from '@/components/banda-ventana'
import { Cargando, ErrorCarga, Vacio } from '@/components/estados'
import { useEdicion } from '@/features/material-clase/api/use-cambiar-material'
import { useMaterialDocente } from '@/features/material-clase/api/use-material-docente'
import { MaterialSemanas } from '@/features/material-clase/components/material-semanas'
import { SelectorSeccion } from '@/features/material-clase/components/selector-seccion'

function PaginaMaterialClase() {
  const { data, isPending, refetch } = useMaterialDocente()
  const edicion = useEdicion()
  // Abre en la sección de `?seccion=`; sin ella o con una ajena, en la primera.
  const [id, setId] = useState(Route.useSearch().seccion)

  if (isPending) return <Cargando />
  // Solo sin datos: si falla una relectura, la página y sus avisos siguen.
  if (!data)
    return (
      <ErrorCarga
        mensaje="No se pudo cargar el material."
        alReintentar={() => refetch()}
      />
    )

  const elegida = data.secciones.find((s) => s.id === id) ?? data.secciones[0]

  return (
    <>
      <BandaVentana carpeta="Gestión Educativa" titulo="Material de clase" />
      <BarraTitulo titulo="Material de clase" derecha={data.periodo?.codigo} />
      {elegida ? (
        <div className="flex flex-col lg:gap-6 lg:px-8 lg:pt-6 lg:pb-12">
          <SelectorSeccion
            secciones={data.secciones}
            elegida={elegida.id}
            alElegir={setId}
          />
          <div className="max-lg:p-4">
            {/* `key`: filtros, formularios y avisos son de cada sección. */}
            <MaterialSemanas
              key={elegida.id}
              seccion={elegida}
              semanaActual={data.semana_actual}
              docente={data.docente}
              edicion={edicion}
            />
          </div>
        </div>
      ) : (
        <Vacio mensaje="No tienes secciones en este periodo." />
      )}
    </>
  )
}

export const Route = createFileRoute('/_auth/material-clase')({
  // La sección con la que abre va en la URL: el horario del docente enlaza a la suya.
  validateSearch: (search: Record<string, unknown>): { seccion?: number } => ({
    seccion: typeof search.seccion === 'number' ? search.seccion : undefined,
  }),
  component: PaginaMaterialClase,
})
