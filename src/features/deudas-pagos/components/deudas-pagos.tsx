import { useAuth } from '@clerk/react'
import { useQueryClient } from '@tanstack/react-query'
import { type ReactNode, useEffect, useRef, useState } from 'react'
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

/** Lo que dice la URL al volver de Stripe (`?pago=`). */
export type Regreso = 'ok' | 'cancelado'

/**
 * Contenido de «Deudas y pagos»: el resumen y las dos tablas, con los datos del
 * back (`useDeuda`). La banda y la barra de título las pone la ruta.
 *
 * `pago` solo decide el mensaje: si está pagado lo dice `deuda_pendiente`. Con
 * `ok` se relee hasta que no quede deuda, 30 s como máximo. «Pago registrado»
 * exige haber visto la deuda y luego no verla: un `?pago=ok` escrito a mano por
 * quien nunca debió no confirma nada (y tampoco hay nada que esperar).
 */
export function DeudasPagos({ pago }: { pago?: Regreso }) {
  const [agotado, setAgotado] = useState(false)
  const { data, isPending, refetch } = useDeuda({
    sondear: pago === 'ok' && !agotado,
  })
  // Lo primero que se leyó: ¿había deuda? (se fija una vez, al llegar el primer dato)
  const habiaDeuda = useRef<boolean>(undefined)
  if (data && habiaDeuda.current === undefined)
    habiaDeuda.current = data.deuda_pendiente
  const sinAviso = pago === 'ok' && habiaDeuda.current === false
  const confirmado =
    pago === 'ok' && habiaDeuda.current && data?.deuda_pendiente === false
  const queryClient = useQueryClient()
  const { userId } = useAuth()

  useEffect(() => {
    if (pago !== 'ok') return
    const reloj = setTimeout(() => setAgotado(true), 30_000)
    return () => clearTimeout(reloj)
  }, [pago])

  // La matrícula guardada en caché todavía dice que debe.
  useEffect(() => {
    if (confirmado)
      queryClient.invalidateQueries({ queryKey: ['matricula', userId] })
  }, [confirmado, queryClient, userId])

  if (isPending) return <Cargando />
  // Si falla una relectura, lo ya leído se queda en pantalla.
  if (!data)
    return (
      <ErrorCarga
        mensaje="No se pudieron cargar tus deudas y pagos."
        alReintentar={() => refetch()}
      />
    )
  return (
    <div className="flex flex-col gap-6 p-4 lg:gap-7 lg:px-8 lg:pt-7 lg:pb-12">
      {pago && !sinAviso && (
        <p
          role="status"
          className={`rounded-lg px-4 py-3 font-semibold text-15 ${confirmado ? 'bg-exito-suave text-exito' : 'bg-accion-suave text-marino-2'}`}
        >
          {pago === 'cancelado'
            ? 'No se completó el pago.'
            : confirmado
              ? 'Pago registrado.'
              : agotado
                ? 'Todavía no vemos tu pago. Actualiza en unos minutos.'
                : 'Confirmando tu pago…'}
        </p>
      )}
      <Resumen {...resumen(data)} />
      <Bloque id="dp-pen" titulo="Deudas pendientes">
        <TablaPendientes pendientes={data.pendientes} />
      </Bloque>
      <Bloque id="dp-pag" titulo="Pagos realizados">
        <TablaPagos pagos={data.pagos} />
      </Bloque>
    </div>
  )
}
