import type { RefObject } from 'react'
import type { components } from '@/lib/api/schema'
import { cn } from '@/lib/utils'
import { textoPlazo } from '@/utils/fecha'
import { useVerificarPago } from '../hooks/use-verificar-pago'
import { type Linea, lineas, unir } from '../utils/validacion'
import { EstadoPago, VerificarPago } from './verificar-pago'

type Matricula = components['schemas']['Matricula']

export const TEXTO_BLOQUEO =
  'Ya te matriculaste: tu matrícula no se puede cambiar.'

const ICONO = {
  cumple: 'M5 12.5l4.5 4.5L19 7.5',
  falla: 'M6 6l12 12M18 6L6 18',
}

function Icono({ falla, tamano }: { falla: boolean; tamano: 'g' | 'p' }) {
  return (
    <span
      className={cn(
        'flex flex-none items-center justify-center rounded-full',
        tamano === 'g' ? 'size-6' : 'size-5.5',
        falla ? 'bg-peligro-suave text-peligro' : 'bg-exito-suave text-exito',
      )}
    >
      <svg
        width={tamano === 'g' ? 13 : 12}
        height={tamano === 'g' ? 13 : 12}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={falla ? ICONO.falla : ICONO.cumple} />
      </svg>
    </span>
  )
}

/**
 * Panel «Validación»: pinta lo que el back calculó. Escritorio, las 5 reglas;
 * celular, el plazo, las que fallan y una línea con las que cumplen. Ya
 * matriculado, solo el texto del bloqueo. `paneles` guarda las dos secciones:
 * la página les da el foco al matricular (la oculta lo ignora).
 */
export function ValidacionMatricula({
  matricula,
  paneles,
}: {
  matricula: Matricula
  paneles: RefObject<(HTMLElement | null)[]>
}) {
  // Al verificar el pago su botón desaparece: el foco pasa al panel visible, como al matricular.
  const pago = useVerificarPago(() => {
    for (const panel of paneles.current) panel?.focus()
  })
  const completada = matricula.estado === 'completado'
  const todas = lineas(matricula)
  const fallan = todas.filter((l) => l.falta)
  const resumen = completada
    ? TEXTO_BLOQUEO
    : fallan.length
      ? `${fallan.length} ${fallan.length > 1 ? 'pendientes' : 'pendiente'}`
      : 'Todo en orden'
  return (
    <>
      <section
        ref={(el) => {
          paneles.current[0] = el
        }}
        tabIndex={-1}
        aria-labelledby="m-res"
        className="flex flex-wrap overflow-hidden rounded-lg border border-borde bg-superficie focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2 max-lg:hidden"
      >
        <div className="flex flex-[1_0_150px] flex-col justify-center gap-0.5 bg-accion-suave px-5.5 py-3.5">
          <h2 id="m-res" className="font-semibold text-16 text-marino">
            Validación
          </h2>
          <span
            className={cn(
              'font-semibold text-15',
              fallan.length && !completada ? 'text-peligro' : 'text-exito',
            )}
          >
            {resumen}
          </span>
        </div>
        {!completada && (
          <ul
            aria-label="Validaciones"
            className="grid flex-[999_1_760px] grid-cols-[repeat(auto-fit,minmax(180px,1fr))]"
          >
            {todas.map((l) => (
              <LineaEscritorio key={l.titulo} linea={l} pago={pago} />
            ))}
          </ul>
        )}
      </section>

      <section
        ref={(el) => {
          paneles.current[1] = el
        }}
        tabIndex={-1}
        aria-label="Validación de la matrícula"
        className="flex flex-col gap-3 rounded-lg border border-borde bg-superficie p-4 focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2 lg:hidden"
      >
        {completada ? (
          <p className="font-medium text-15 text-exito">{TEXTO_BLOQUEO}</p>
        ) : (
          <>
            <span className="text-14 text-texto-2 tabular-nums">
              Plazo: {textoPlazo(matricula.plazo_inicio, matricula.plazo_fin)}
            </span>
            {fallan.map((l) => (
              <div key={l.titulo} className="grid grid-cols-[22px_1fr] gap-2">
                <Icono falla tamano="p" />
                <span className="flex flex-col gap-1">
                  <span className="font-semibold text-15">{l.titulo}</span>
                  <span className="text-14 text-texto-2 tabular-nums">
                    {l.valor}
                  </span>
                  {l.deuda && <VerificarPago pago={pago} movil />}
                </span>
              </div>
            ))}
            <CumpleMovil cumplen={todas.filter((l) => !l.falta)} />
            <EstadoPago mensaje={pago.mensaje} />
          </>
        )}
      </section>
    </>
  )
}

function LineaEscritorio({
  linea,
  pago,
}: {
  linea: Linea
  pago: ReturnType<typeof useVerificarPago>
}) {
  const falla = linea.falta !== null
  return (
    <li className="flex min-h-17 items-center gap-3.5 border-atenuado border-l px-4.5 py-3.5">
      <Icono falla={falla} tamano="g" />
      <span className="flex min-w-0 flex-col gap-px">
        <span className="text-13 text-texto-2">
          {linea.titulo}
          <span className="sr-only">{falla ? ': no cumple' : ': cumple'}</span>
        </span>
        <span
          // Sin `cn`: tailwind-merge toma `text-15` por un color y lo borra al ver `text-peligro`.
          className={`font-semibold text-15 leading-snug tabular-nums ${falla ? 'text-peligro' : ''}`}
        >
          {linea.valor}
        </span>
        {linea.deuda && (
          <>
            {falla && <VerificarPago pago={pago} />}
            <EstadoPago mensaje={pago.mensaje} />
          </>
        )}
      </span>
    </li>
  )
}

/** «Requisitos, máximo de créditos y cupos: cumple». */
function CumpleMovil({ cumplen }: { cumplen: Linea[] }) {
  if (!cumplen.length) return null
  const texto = `${unir(cumplen.map((l) => l.breve))}: cumple`
  return (
    <span className="flex items-start gap-2 font-medium text-15 text-exito leading-snug">
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="mt-0.5 flex-none"
      >
        <path d={ICONO.cumple} />
      </svg>
      {texto[0].toUpperCase() + texto.slice(1)}
    </span>
  )
}
