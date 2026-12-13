import { createFileRoute } from '@tanstack/react-router'
import { BandaVentana, BarraTitulo } from '@/components/banda-ventana'
import { Cargando, ErrorCarga, Vacio } from '@/components/estados'
import { useYo } from '@/features/auth/api/use-yo'
import { nombreCompleto } from '@/features/barra-sga/utils/catalogo'
import { usePlanAcademico } from '@/features/plan-academico/api/use-plan-academico'
import { HojaImpresa } from '@/features/plan-academico/components/hoja-impresa'
import { PlanAcademico } from '@/features/plan-academico/components/plan-academico'
import { PlanMovil } from '@/features/plan-academico/components/plan-movil'

// Botón sobre la banda marino (solo escritorio).
const BOTON_BANDA =
  'h-11 cursor-pointer rounded-lg border border-sobre-marino-tenue px-4.5 font-semibold text-15 text-fondo hover:bg-fondo/10 focus-visible:outline-2 focus-visible:outline-fondo focus-visible:outline-offset-2'

function PaginaPlan() {
  const { plan: elegido } = Route.useSearch()
  const { data: yo } = useYo()
  const { data, error, isPending, refetch } = usePlanAcademico()

  if (isPending) return <Cargando />
  if (error)
    return (
      <ErrorCarga
        mensaje="No se pudo cargar tu plan académico."
        alReintentar={() => refetch()}
      />
    )
  if (data.cursos.length === 0)
    return <Vacio mensaje="Tu plan de estudios aún no tiene cursos." />

  // Un `?plan=` que no está en la lista, o el propio, muestra el del alumno.
  const otro = data.planes.find((p) => p.id === elegido && !p.propio)

  return (
    <>
      <div className="print:hidden">
        <BandaVentana
          carpeta="Gestión Educativa"
          titulo={`Plan Académico · ${data.plan.nombre}`}
          estado={
            data.plan.estado === 'vigente'
              ? { tono: 'exito', texto: 'Vigente' }
              : { tono: 'pendiente', texto: 'Cerrado' }
          }
        >
          <button
            type="button"
            onClick={() => window.print()}
            className={BOTON_BANDA}
          >
            Imprimir plan
          </button>
        </BandaVentana>
        <BarraTitulo titulo="Plan Académico" derecha={data.plan.nombre} />
        <div className="max-lg:hidden">
          <PlanAcademico plan={data} otro={otro} />
        </div>
        <PlanMovil plan={data} />
      </div>
      <HojaImpresa plan={data} alumno={yo && nombreCompleto(yo)} />
    </>
  )
}

export const Route = createFileRoute('/_auth/plan')({
  // El plan elegido va en la URL: se puede recargar, compartir y volver atrás.
  validateSearch: (search: Record<string, unknown>): { plan?: number } => ({
    plan: typeof search.plan === 'number' ? search.plan : undefined,
  }),
  component: PaginaPlan,
})
