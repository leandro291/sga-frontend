import { createFileRoute } from '@tanstack/react-router'
import { useId, useState } from 'react'
import { BandaVentana, BarraTitulo } from '@/components/banda-ventana'
import { Cargando, ErrorCarga, Vacio } from '@/components/estados'
import { useAlumnos } from '@/features/secciones-alumnos/api/use-alumnos'
import { useSecciones } from '@/features/secciones-alumnos/api/use-secciones'
import { ListaAlumnos } from '@/features/secciones-alumnos/components/lista-alumnos'
import { ResumenSeccion } from '@/features/secciones-alumnos/components/resumen-seccion'
import { SelectorSeccion } from '@/features/secciones-alumnos/components/selector-seccion'

function PaginaSecciones() {
  const { data, error, isPending, refetch } = useSecciones()
  const [id, setId] = useState<number>()
  const titulo = useId()
  // Los alumnos se piden al elegir la sección; sin ella, `id` es `undefined` y no se pide nada.
  const elegida = data?.secciones.find((s) => s.id === id) ?? data?.secciones[0]
  const alumnos = useAlumnos(elegida?.id)

  if (isPending) return <Cargando />
  if (error)
    return (
      <ErrorCarga
        mensaje="No se pudieron cargar tus secciones."
        alReintentar={() => refetch()}
      />
    )
  if (!data.periodo || !elegida)
    return <Vacio mensaje="No tienes secciones en este periodo." />

  const { periodo, secciones } = data
  const total = secciones.reduce((suma, s) => suma + s.alumnos, 0)

  return (
    <>
      <BandaVentana
        carpeta="Carga académica"
        titulo={`Secciones y alumnos · ${periodo.codigo}`}
      >
        <span className="text-15 text-sobre-marino-tenue">
          {secciones.length} secciones · {total} alumnos
        </span>
      </BandaVentana>
      <BarraTitulo titulo="Secciones y alumnos" derecha={periodo.codigo} />
      <div className="lg:flex lg:flex-col lg:gap-7 lg:px-8 lg:pt-7 lg:pb-12">
        <SelectorSeccion
          secciones={secciones}
          elegida={elegida.id}
          alElegir={setId}
        />
        <section
          aria-labelledby={titulo}
          className="flex flex-col max-lg:gap-4 max-lg:px-4 max-lg:pt-4 max-lg:pb-6 lg:overflow-hidden lg:rounded-lg lg:border lg:border-borde lg:bg-superficie"
        >
          <h2
            id={titulo}
            className="font-semibold text-16 text-marino max-lg:sr-only lg:flex lg:min-h-14.5 lg:items-center lg:border-borde lg:border-b lg:px-5.5"
          >
            Lista de alumnos · {elegida.curso_codigo} {elegida.curso_nombre}{' '}
            {elegida.seccion}
          </h2>
          {alumnos.isPending ? (
            <Cargando />
          ) : alumnos.error ? (
            <ErrorCarga
              mensaje="No se pudo cargar la lista de alumnos."
              alReintentar={() => alumnos.refetch()}
            />
          ) : (
            <>
              <ResumenSeccion resumen={alumnos.data.resumen} />
              <ListaAlumnos key={elegida.id} alumnos={alumnos.data.alumnos} />
            </>
          )}
        </section>
      </div>
    </>
  )
}

export const Route = createFileRoute('/_auth/secciones')({
  component: PaginaSecciones,
})
