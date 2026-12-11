import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { BandaVentana, BarraTitulo } from '@/components/banda-ventana'
import { Cargando, ErrorCarga, Vacio } from '@/components/estados'
import { FormulaCalificacion } from '@/features/registro-notas/components/formula-calificacion'
import { useSecciones } from '@/features/secciones-alumnos/api/use-secciones'
import { SelectorSeccion } from '@/features/secciones-alumnos/components/selector-seccion'

function PaginaNotas() {
  const { data, isPending, refetch } = useSecciones()
  const [id, setId] = useState<number>()

  if (isPending) return <Cargando />
  // Solo sin datos: si falla una relectura, no se pierde el borrador.
  if (!data)
    return (
      <ErrorCarga
        mensaje="No se pudieron cargar tus secciones."
        alReintentar={() => refetch()}
      />
    )
  const elegida = data.secciones.find((s) => s.id === id) ?? data.secciones[0]
  if (!data.periodo || !elegida)
    return <Vacio mensaje="No tienes secciones en este periodo." />

  return (
    <>
      <BandaVentana
        carpeta="Gestión Educativa"
        titulo={`Registro de Notas · ${elegida.curso_codigo} ${elegida.curso_nombre} ${elegida.seccion}`}
      />
      <BarraTitulo titulo="Registro de Notas" derecha={data.periodo.codigo} />
      <div className="lg:flex lg:flex-col lg:gap-7 lg:px-8 lg:pt-7 lg:pb-12">
        <SelectorSeccion
          secciones={data.secciones}
          elegida={elegida.id}
          alElegir={setId}
        />
        <div className="max-lg:p-4">
          {/* `key`: el borrador es de cada sección. */}
          <FormulaCalificacion key={elegida.id} seccionId={elegida.id} />
        </div>
      </div>
    </>
  )
}

export const Route = createFileRoute('/_auth/notas')({
  component: PaginaNotas,
})
