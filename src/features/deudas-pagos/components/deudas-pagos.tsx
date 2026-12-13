import type { ReactNode } from 'react'
import { Cargando, ErrorCarga } from '@/components/estados'
import { useDeuda } from '../api/use-deuda'
import { resumen } from '../utils/resumen'
import { Resumen } from './resumen'
import { TablaPagos } from './tabla-pagos'
import { TablaPendientes } from './tabla-pendientes'

// Escritorio: una tarjeta con su cabecera; celular: el título suelto sobre sus tarjetas.
function Bloque({
  id,
  titulo,
  children,
}: {
  id: string
  titulo: string
  children: ReactNode
}) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-3 lg:gap-0 lg:overflow-hidden lg:rounded-lg lg:border lg:border-borde lg:bg-superficie"
    >
      <h2
        id={id}
        className="font-bold text-16 text-marino lg:flex lg:h-13 lg:items-center lg:border-borde lg:border-b lg:px-5.5 lg:font-semibold"
      >
        {titulo}
      </h2>
      {children}
    </section>
  )
}

/**
 * Contenido de «Deudas y pagos»: el resumen y las dos tablas. Si hay deuda lo
 * dice el back (`useDeuda`); los montos y fechas son el ejemplo fijo de `utils/`.
 * La banda y la barra de título las pone la ruta.
 */
export function DeudasPagos() {
  const { data, isPending, refetch } = useDeuda()
  if (isPending) return <Cargando />
  // Si falla una relectura, lo ya leído se queda en pantalla.
  if (!data)
    return (
      <ErrorCarga
        mensaje="No se pudieron cargar tus deudas y pagos."
        alReintentar={() => refetch()}
      />
    )
  const r = resumen(data.deuda_pendiente)
  return (
    <div className="flex flex-col gap-6 p-4 lg:gap-7 lg:px-8 lg:pt-7 lg:pb-12">
      <Resumen {...r} />
      <Bloque id="dp-pen" titulo="Deudas pendientes">
        <TablaPendientes pendientes={r.pendientes} />
      </Bloque>
      <Bloque id="dp-pag" titulo="Pagos realizados">
        <TablaPagos pagos={r.pagos} />
      </Bloque>
    </div>
  )
}
