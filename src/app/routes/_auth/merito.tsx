import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { BandaVentana, BarraTitulo } from '@/components/banda-ventana'
import { Cargando, ErrorCarga, Vacio } from '@/components/estados'
import { AccionesReconocimiento } from '@/features/constancias/components/acciones-reconocimiento'
import { useMerito } from '@/features/merito/api/use-merito'
import { OrdenMerito } from '@/features/merito/components/orden-merito'
import { promedio } from '@/features/merito/utils/formato'

function PaginaMerito() {
  const { data, error, isPending, refetch } = useMerito()
  const [codigo, setCodigo] = useState<string>()

  if (isPending) return <Cargando />
  if (error)
    return (
      <ErrorCarga
        mensaje="No se pudo cargar tu orden de mérito."
        alReintentar={() => refetch()}
      />
    )

  // Al abrir, el periodo más reciente con puesto publicado; si no hay, el primero.
  const { periodos, promedio_acumulado: acumulado } = data
  const elegido =
    periodos.find((p) => p.periodo === codigo) ??
    periodos.find((p) => p.merito) ??
    periodos[0]
  if (!elegido) return <Vacio mensaje="Aún no tienes periodos registrados." />
  const acum = acumulado === null ? '—' : promedio(acumulado)

  return (
    <>
      <BandaVentana
        carpeta="Gestión Educativa"
        titulo="Orden de Mérito · Ingeniería de Sistemas"
      >
        <span className="text-15 text-sobre-marino-tenue">
          Promedio ponderado acumulado{' '}
          <b className="ml-2 text-17 text-fondo tabular-nums">{acum}</b>
        </span>
      </BandaVentana>
      <BarraTitulo titulo="Orden de Mérito" derecha={`Promedio ${acum}`} />
      <div className="lg:px-8 lg:pt-7 lg:pb-12">
        <OrdenMerito
          periodos={periodos}
          elegido={elegido}
          alElegir={setCodigo}
          acciones={(p) => (
            <AccionesReconocimiento key={p.periodo} periodo={p.periodo} />
          )}
        />
      </div>
    </>
  )
}

export const Route = createFileRoute('/_auth/merito')({
  component: PaginaMerito,
})
