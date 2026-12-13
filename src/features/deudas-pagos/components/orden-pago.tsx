import { useEffect, useRef, useState } from 'react'
import type { components } from '@/lib/api/schema'
import { ENTRADA_CONFIRMACION, foco } from '@/utils/estilos'
import { fechaCorta } from '@/utils/fecha'
import { soles } from '@/utils/moneda'
import { usePagar } from '../api/use-pagar'

const ICONO = {
  cerrar: 'M6 6l12 12M18 6L6 18',
  copiar: 'M9 9h11v11H9zM5 15H4V4h11v1',
  copiado: 'M5 12.5l4.5 4.5L19 7.5',
}

function Icono({ d, clase }: { d: string; clase: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={clase}
    >
      <path d={d} />
    </svg>
  )
}

/** «Faltan 113 días», «Vence hoy», «Vencida hace 1 día». */
function plazo(dias: number) {
  const n = Math.abs(dias)
  const texto = `${n} ${n === 1 ? 'día' : 'días'}`
  if (dias < 0) return `Vencida hace ${texto}`
  if (dias === 0) return 'Vence hoy'
  return `${n === 1 ? 'Falta' : 'Faltan'} ${texto}`
}

const ETIQUETA = 'text-14 text-texto-2 lg:text-13'
const CELDA = 'flex min-w-0 flex-col p-4 lg:px-7 lg:py-5.5'

/**
 * La orden de pago de una deuda: diálogo nativo (hoja en el celular, cuadro en
 * escritorio). Se monta al abrir y avisa al cerrarse; el navegador atiende Esc y
 * devuelve el foco a quien lo abrió.
 */
export function OrdenPago({
  deuda,
  alCerrar,
}: {
  deuda: components['schemas']['DeudaPendiente']
  alCerrar: () => void
}) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const [copia, setCopia] = useState<'ok' | 'no'>()
  const pagar = usePagar()
  // Clics del mismo instante pasan antes de que `isPending` cambie: esta marca no espera.
  const enviando = useRef(false)
  // Fondo del diálogo: solo cierra si el pulsar también empezó ahí (no al soltar un arrastre).
  const pulsoEnFondo = useRef(false)
  // Con la URL ya en la mano el navegador aún tarda en irse: sigue ocupado.
  const ocupado = pagar.isPending || pagar.isSuccess
  // Con el código HTTP en `cause` el back respondió y `message` es su `detail`.
  const mensaje =
    typeof pagar.error?.cause === 'number'
      ? pagar.error.message
      : 'No se pudo iniciar el pago. Inténtalo de nuevo.'
  const monto = soles(deuda.monto_centimos / 100)

  useEffect(() => {
    dialogo.current?.showModal()
  }, [])

  // Con «Atrás» desde Stripe el navegador puede devolver la página tal como
  // estaba: libera el botón.
  useEffect(() => {
    const alVolver = (e: PageTransitionEvent) => {
      if (!e.persisted) return
      enviando.current = false
      pagar.reset()
    }
    window.addEventListener('pageshow', alVolver)
    return () => window.removeEventListener('pageshow', alVolver)
  }, [pagar.reset])

  async function copiar() {
    try {
      await navigator.clipboard.writeText(deuda.codigo_pago)
      setCopia('ok')
    } catch {
      setCopia('no')
    }
  }

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: con teclado se cierra con Esc.
    <dialog
      ref={dialogo}
      aria-labelledby="op-tit"
      onClose={alCerrar}
      // Fondo oscuro: solo ahí el destino es el propio diálogo.
      onPointerDown={(e) => {
        pulsoEnFondo.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        if (pulsoEnFondo.current && e.target === e.currentTarget)
          e.currentTarget.close()
      }}
      className={`m-0 max-h-11/12 w-full max-w-none overscroll-contain rounded-t-2xl bg-superficie p-0 text-texto shadow-2xl backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-texto/50 max-lg:mt-auto lg:m-auto lg:w-130 lg:rounded-xl ${ENTRADA_CONFIRMACION}`}
    >
      <div
        data-tone="dark"
        className="flex items-start justify-between gap-4 bg-marino py-4 pr-2 pl-4 text-fondo lg:py-6 lg:pr-4 lg:pl-7"
      >
        <div className="flex min-w-0 flex-col gap-1">
          <p className="font-semibold text-14 text-sobre-marino-tenue lg:text-13 lg:text-resalte lg:uppercase lg:tracking-wider">
            Orden de pago
          </p>
          <h2 id="op-tit" className="font-bold text-18 lg:text-20">
            {deuda.concepto} · {deuda.periodo ?? '—'}
          </h2>
        </div>
        <button
          type="button"
          aria-label="Cerrar orden de pago"
          onClick={() => dialogo.current?.close()}
          className="flex size-11 flex-none items-center justify-center rounded-lg lg:h-13 hover:bg-fondo/10 focus-visible:outline-2 focus-visible:outline-fondo focus-visible:outline-offset-2"
        >
          <Icono d={ICONO.cerrar} clase="size-5" />
        </button>
      </div>

      <dl className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] border-atenuado border-b lg:grid-cols-2">
        <div className={`${CELDA} gap-1`}>
          <dt className={ETIQUETA}>Monto a pagar</dt>
          <dd className="wrap-anywhere font-bold text-28 text-marino tabular-nums leading-tight">
            {monto}
          </dd>
        </div>
        <div className={`${CELDA} gap-2 border-atenuado border-l`}>
          <dt className={ETIQUETA}>Vence</dt>
          <dd className="flex flex-col items-start gap-2">
            <span className="font-semibold text-16 tabular-nums">
              {fechaCorta(deuda.vence_el)}
            </span>
            <span
              className={`rounded-md px-2.5 py-0.5 font-bold text-13 tabular-nums lg:font-semibold ${deuda.dias_para_vencer <= 7 ? 'bg-peligro-suave text-peligro' : 'bg-accion-suave text-marino-2'}`}
            >
              {plazo(deuda.dias_para_vencer)}
            </span>
          </dd>
        </div>
      </dl>

      <div className="p-4 lg:px-7 lg:pt-6 lg:pb-7">
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dorado border-dashed bg-dorado-suave p-4 text-center lg:p-5.5">
          <p className="font-semibold text-14 text-dorado-texto lg:text-13 lg:uppercase lg:tracking-wider">
            Código de pago
          </p>
          <p className="select-all font-bold text-22 text-marino tabular-nums wrap-anywhere tracking-[.02em] lg:text-28 lg:tracking-[.06em]">
            {deuda.codigo_pago}
          </p>
          <button
            type="button"
            onClick={copiar}
            className={`flex h-11 items-center gap-3 rounded-lg border bg-superficie px-6 font-semibold text-15 ${copia === 'ok' ? 'border-exito text-exito' : 'border-borde-campo text-marino'} ${foco}`}
          >
            <Icono
              d={copia === 'ok' ? ICONO.copiado : ICONO.copiar}
              clase="size-4"
            />
            {copia === 'ok' ? 'Código copiado' : 'Copiar código'}
          </button>
          {/* La región está desde el principio para que el aviso se anuncie. */}
          <p role="status" className="text-15 text-peligro">
            {copia === 'no' &&
              'No se pudo copiar. Selecciona el código y cópialo.'}
            {copia === 'ok' && <span className="sr-only">Código copiado</span>}
          </p>
        </div>
      </div>

      <div className="sticky bottom-0 flex flex-col gap-2 border-borde border-t bg-superficie p-4 lg:px-7">
        {pagar.isError && (
          <p role="alert" className="text-center text-15 text-peligro">
            {mensaje}
          </p>
        )}
        <button
          type="button"
          aria-disabled={ocupado || undefined}
          onClick={() => {
            if (enviando.current) return
            enviando.current = true
            pagar.mutate(deuda.id, {
              onError: () => {
                enviando.current = false
              },
            })
          }}
          className={`h-12 w-full rounded-lg bg-accion font-semibold text-15 text-superficie tabular-nums hover:bg-marino-2 aria-disabled:cursor-progress ${foco}`}
        >
          {ocupado ? 'Abriendo el pago…' : `Pagar ${monto}`}
        </button>
      </div>
    </dialog>
  )
}
