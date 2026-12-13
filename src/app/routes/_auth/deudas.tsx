import { createFileRoute, Link } from '@tanstack/react-router'
import { BandaVentana, BarraTitulo } from '@/components/banda-ventana'
import { Vacio } from '@/components/estados'
import { useYo } from '@/features/auth/api/use-yo'
import { rolDe } from '@/features/barra-sga/utils/catalogo'
import {
  DeudasPagos,
  type Regreso,
} from '@/features/deudas-pagos/components/deudas-pagos'

const VOLVER =
  'flex h-10 items-center rounded-lg border border-sobre-marino-tenue px-4.5 font-semibold text-15 text-fondo hover:bg-fondo/10 hover:text-fondo focus-visible:outline-2 focus-visible:outline-fondo focus-visible:outline-offset-2'

// Ventana del estudiante: un docente no llama al endpoint (daría 403).
function PaginaDeudas() {
  const { data: yo } = useYo()
  const { pago } = Route.useSearch()
  if (!yo || rolDe(yo.roles) !== 'estudiante')
    return (
      <>
        <h1 className="px-7.5 pt-6 font-bold text-22 text-marino">
          Deudas y pagos
        </h1>
        <Vacio mensaje="Esta ventana es solo para estudiantes." />
      </>
    )
  return (
    <>
      <BandaVentana
        carpeta="Gestión Educativa"
        titulo={`Deudas y pagos · ${yo.apellido_paterno} ${yo.apellido_materno}`}
      >
        <Link to="/matricula" className={VOLVER}>
          Volver a Matrícula
        </Link>
      </BandaVentana>
      <BarraTitulo
        titulo="Deudas y pagos"
        volver="/matricula"
        volverEtiqueta="Volver a Matrícula"
      />
      <DeudasPagos pago={pago} />
    </>
  )
}

export const Route = createFileRoute('/_auth/deudas')({
  // `?pago=` lo pone Stripe al devolver al estudiante; otro valor se ignora.
  validateSearch: (search: Record<string, unknown>): { pago?: Regreso } => ({
    pago:
      search.pago === 'ok' || search.pago === 'cancelado'
        ? search.pago
        : undefined,
  }),
  component: PaginaDeudas,
})
