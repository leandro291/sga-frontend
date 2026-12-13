import { Link } from '@tanstack/react-router'
import { type ReactNode, useId, useRef, useState } from 'react'
import { Aviso, Avisos } from '@/components/aviso'
import { BotonBanda } from '@/components/banda-ventana'
import type { components } from '@/lib/api/schema'
import { cn } from '@/lib/utils'
import { ENTRADA_CONFIRMACION } from '@/utils/estilos'
import { useCompletar, type useGuardarBorrador } from '../api/use-matricula'
import { detalleDe } from '../utils/formato'
import { pendientes, unir } from '../utils/validacion'
import { EstadoGuardado } from './estado-guardado'

type Matricula = components['schemas']['Matricula']

const BASE =
  'rounded-lg border font-semibold text-15 aria-disabled:cursor-progress focus-visible:outline-2 focus-visible:outline-offset-2'

/**
 * Acciones de la pantalla: el botón «Matricular» con su confirmación, el aviso
 * de guardado y los avisos. Es de la página: reparte `banda` (escritorio, va en
 * `BandaVentana`) y `barra` (celular, va al final) y monta el diálogo y la
 * región de avisos. `enfocar` lleva el foco al panel «Validación» al terminar.
 */
export function Matricular({
  matricula,
  guardar,
  enfocar,
  avisos,
  children,
}: {
  matricula: Matricula
  guardar: ReturnType<typeof useGuardarBorrador>
  enfocar: () => void
  avisos?: ReactNode
  children: (partes: { banda: ReactNode; barra: ReactNode }) => ReactNode
}) {
  const completar = useCompletar()
  const dialogo = useRef<HTMLDialogElement>(null)
  const [intento, setIntento] = useState(false)
  const id = useId()
  const completada = matricula.estado === 'completado'
  const faltan = pendientes(matricula)
  const ocupado = guardar.isPending || completar.isPending
  const elegidos = matricula.cursos.flatMap((c) =>
    c.elegida ? [{ curso: c, ...c.elegida }] : [],
  )
  const falta = faltan.length ? `Para matricularte falta ${unir(faltan)}.` : ''

  function alPulsar() {
    if (ocupado) return
    completar.reset()
    if (faltan.length) setIntento(true)
    else dialogo.current?.showModal()
  }

  function confirmar() {
    dialogo.current?.close()
    setIntento(false)
    completar.mutate({}, { onSuccess: enfocar })
  }

  // «Matricular» en la banda (`BotonBanda`) y en la barra del celular: mismas reglas, otro estilo.
  const comunes = (idBoton: string) => ({
    'aria-describedby': falta ? `${idBoton}-falta` : undefined,
    'aria-disabled': ocupado || undefined,
    'aria-busy': ocupado || undefined,
    onClick: alPulsar,
  })

  const banda = completada ? null : (
    <>
      <EstadoGuardado guardar={guardar} sobreMarino />
      <BotonBanda
        variante={faltan.length ? 'contorno' : 'resalte'}
        {...comunes(`${id}-b`)}
      >
        Matricular
      </BotonBanda>
      {falta && (
        <p id={`${id}-b-falta`} className="sr-only">
          {falta}
        </p>
      )}
    </>
  )

  const barra = completada ? null : (
    <div className="sticky bottom-0 z-10 flex flex-col gap-2 border-borde border-t bg-superficie p-4 lg:hidden">
      <div className="flex items-baseline justify-between gap-3 text-15">
        <span className="font-semibold">Total de créditos</span>
        <span
          className={cn(
            'font-bold text-16 tabular-nums',
            matricula.validacion.creditos > matricula.max_creditos &&
              'text-peligro',
          )}
        >
          {matricula.validacion.creditos} de {matricula.max_creditos}
        </span>
      </div>
      <EstadoGuardado guardar={guardar} />
      <button
        type="button"
        {...comunes(`${id}-m`)}
        className={cn(
          BASE,
          'h-12 w-full focus-visible:outline-accion',
          faltan.length
            ? 'border-borde-campo bg-superficie text-marino'
            : 'border-accion bg-accion text-superficie',
        )}
      >
        Matricular
      </button>
      {falta && (
        <p id={`${id}-m-falta`} className="text-center text-14 text-peligro">
          {falta}
        </p>
      )}
    </div>
  )

  return (
    <>
      {children({ banda, barra })}

      <dialog
        ref={dialogo}
        aria-labelledby={`${id}-t`}
        aria-describedby={`${id}-d`}
        className={`m-0 max-h-[92dvh] w-full max-w-none overscroll-contain rounded-t-2xl bg-superficie p-0 text-texto shadow-2xl backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-texto/50 max-lg:mt-auto lg:m-auto lg:w-120 lg:max-w-[calc(100%-4rem)] lg:rounded-xl ${ENTRADA_CONFIRMACION}`}
      >
        <div className="px-4 pt-5 lg:px-7 lg:pt-7">
          <h1
            id={`${id}-t`}
            className="font-bold text-18 text-marino lg:text-20"
          >
            ¿Matricularte en {matricula.periodo}?
          </h1>
          <p id={`${id}-d`} className="mt-2 text-14 text-texto-2 lg:text-15">
            Después no podrás cambiar tu matrícula.
          </p>
        </div>
        <ul className="mx-4 mt-4 overflow-hidden rounded-lg border border-atenuado lg:mx-7 lg:mt-5">
          {elegidos.map(({ curso, seccion, grupo }) => {
            const s = curso.secciones.find((x) => x.id === seccion)
            const g = s?.grupos.find((x) => x.id === grupo)
            return (
              <li
                key={curso.codigo}
                className="flex items-center justify-between gap-3 border-atenuado border-t px-4 py-3 text-15 first:border-t-0"
              >
                <span className="min-w-0">
                  <b className="font-semibold text-marino-2 tabular-nums">
                    {curso.codigo}
                  </b>{' '}
                  {curso.nombre}
                  <span className="block text-14 text-texto-2 tabular-nums">
                    Sec. {[s?.codigo, g?.codigo].filter(Boolean).join(' · ')}
                  </span>
                </span>
                <span className="flex-none text-14 text-texto-2 tabular-nums">
                  {curso.creditos} créd.
                </span>
              </li>
            )
          })}
          <li className="flex justify-between gap-3 border-atenuado border-t bg-fondo px-4 py-3 font-semibold text-15">
            <span>Total</span>
            <span className="tabular-nums">
              {matricula.validacion.creditos} créditos
            </span>
          </li>
        </ul>
        {/* Cancelar va primero en el DOM: al abrir, el foco empieza en la acción segura. */}
        <div className="flex gap-2.5 p-4 max-lg:flex-col-reverse lg:justify-end lg:p-7">
          <button
            type="button"
            onClick={() => dialogo.current?.close()}
            className="h-12 rounded-lg border border-borde-campo bg-superficie px-5.5 font-semibold text-15 focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2 lg:h-11"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirmar}
            className="h-12 rounded-lg bg-accion px-5.5 font-semibold text-15 text-superficie focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2 lg:h-11"
          >
            Matricular
          </button>
        </div>
      </dialog>

      <Avisos>
        {guardar.isError && (
          <Aviso
            tono="peligro"
            titulo="No se pudo guardar la matrícula"
            detalle={detalleDe(guardar.error)}
            alCerrar={guardar.reset}
          />
        )}
        {intento && faltan.length > 0 && (
          <Aviso
            tono="peligro"
            titulo="No se pudo matricular"
            detalle={
              <ul className="list-disc pl-5">
                {faltan.map((f) => (
                  <li key={f}>{f[0].toUpperCase() + f.slice(1)}</li>
                ))}
              </ul>
            }
            accion={
              matricula.deuda_pendiente && (
                <Link
                  to="/deudas"
                  className="font-semibold text-accion hover:text-marino-2 focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2"
                >
                  Ver deudas y pagos
                </Link>
              )
            }
            alCerrar={() => setIntento(false)}
          />
        )}
        {completar.isError && (
          <Aviso
            tono="peligro"
            titulo="No se pudo matricular"
            detalle={detalleDe(completar.error)}
            alCerrar={completar.reset}
          />
        )}
        {completar.isSuccess && (
          <Aviso
            tono="exito"
            titulo="Matrícula completada"
            detalle={`N.º ${matricula.numero} · ${matricula.periodo} · ${matricula.validacion.creditos} créditos en ${elegidos.length} cursos`}
            alCerrar={completar.reset}
          />
        )}
        {avisos}
      </Avisos>
    </>
  )
}
