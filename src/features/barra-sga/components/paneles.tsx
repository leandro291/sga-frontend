import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { Dialogo } from '../hooks/use-dialogo'
import type { Alerta, Ventana } from '../utils/catalogo'
import { Destino, foco, Icono, modal, TRAZOS } from './base'

// Bajo la barra y a la derecha; en el celular, a todo el ancho (decisión 9).
function Panel({
  id,
  nombre,
  dialogo,
  children,
}: {
  id: string
  nombre: string
  dialogo: Dialogo
  children: ReactNode
}) {
  return (
    <dialog
      {...dialogo.props}
      id={id}
      aria-label={nombre}
      className={cn(
        modal,
        'inset-x-4 top-13.5 ml-auto w-auto max-w-95 overflow-hidden rounded-lg border border-borde shadow-marino/20 shadow-xl backdrop:bg-transparent max-lg:inset-x-0 max-lg:top-14 max-lg:max-w-none max-lg:rounded-none',
      )}
    >
      {/* Primero en el DOM: showModal() lo enfoca y no una acción (Cerrar sesión). */}
      <button
        type="button"
        aria-label={`Cerrar ${nombre}`}
        onClick={dialogo.cerrar}
        className={cn(
          foco,
          'absolute top-1.5 right-1.5 flex size-11 items-center justify-center rounded-md text-marino',
        )}
      >
        <Icono d={TRAZOS.cerrar} />
      </button>
      {children}
    </dialog>
  )
}

const rotulo = 'font-semibold text-13 text-texto-2 uppercase tracking-wider'

export function PanelAlertas({
  dialogo,
  alertas,
  leidas,
  alMarcarLeidas,
}: {
  dialogo: Dialogo
  alertas: Alerta[]
  leidas: boolean
  alMarcarLeidas: () => void
}) {
  const sinNada = leidas || alertas.length === 0
  return (
    <Panel id="sga-alertas" nombre="Alertas" dialogo={dialogo}>
      <div className="flex min-h-13.5 items-center justify-between gap-4 border-atenuado border-b py-2.5 pr-15 pl-7.5">
        <h2 className="font-semibold text-15 text-marino">Alertas</h2>
        <button
          type="button"
          disabled={sinNada}
          onClick={alMarcarLeidas}
          className={cn(
            foco,
            'h-11 whitespace-nowrap rounded-sm px-4.5 font-semibold text-15',
            sinNada ? 'text-texto-2' : 'text-accion',
          )}
        >
          Marcar como leídas
        </button>
      </div>
      {alertas.length > 0 ? (
        <ul className="p-2">
          {alertas.map((a) => (
            <li key={a.titulo}>
              <Destino
                ventana={a.ventana}
                alIr={dialogo.cerrar}
                className={cn(
                  'flex items-start gap-4.5 rounded-lg p-3.5 text-texto',
                  a.ventana.ruta && foco,
                  !leidas && 'bg-accion-suave',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'mt-2 size-2 flex-none rounded-full',
                    !leidas && 'bg-accion',
                  )}
                />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span
                    className={cn(
                      'text-15',
                      leidas ? 'font-medium' : 'font-semibold',
                    )}
                  >
                    {!leidas && <span className="sr-only">Sin leer: </span>}
                    {a.titulo}
                  </span>
                  <span className="text-15 text-texto-2">{a.texto}</span>
                </span>
                <span className="text-13 text-texto-2 tabular-nums">
                  {a.fecha}
                </span>
              </Destino>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-7.5 py-9.5 text-15 text-texto-2">No tienes alertas.</p>
      )}
    </Panel>
  )
}

export function PanelAyuda({
  dialogo,
  ventana,
}: {
  dialogo: Dialogo
  ventana: Ventana
}) {
  return (
    <Panel id="sga-ayuda" nombre="Ayuda" dialogo={dialogo}>
      <div className="flex flex-col gap-2 border-atenuado border-b py-6 pr-15 pl-7.5">
        <h2 className={rotulo}>Sobre {ventana.titulo}</h2>
        <p className="text-15 leading-normal">{ventana.ayuda}</p>
      </div>
      <div className="flex flex-col gap-1.5 px-7.5 py-6 text-15">
        <h2 className={rotulo}>Mesa de ayuda</h2>
        <p>Lunes a viernes, de 8:00 a 17:00</p>
        <p className="tabular-nums">Anexo 2050</p>
      </div>
    </Panel>
  )
}

export function PanelPerfil({
  dialogo,
  iniciales,
  nombre,
  rol,
  correo,
  alCerrarSesion,
}: {
  dialogo: Dialogo
  iniciales: string
  nombre: string
  rol: string
  correo: string
  alCerrarSesion: () => void
}) {
  return (
    <Panel id="sga-perfil" nombre="Perfil" dialogo={dialogo}>
      <div className="flex items-center gap-4 border-atenuado border-b py-6 pr-15 pl-7.5">
        <span
          aria-hidden="true"
          className="flex h-13 w-11 flex-none items-center justify-center rounded-full bg-accion-suave font-semibold text-16 text-marino-2"
        >
          {iniciales}
        </span>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="font-semibold text-16">{nombre}</span>
          <span className="text-15 text-texto-2">{rol}</span>
        </span>
      </div>
      <dl className="flex gap-7.5 px-7.5 py-6 text-15">
        <dt className="text-texto-2">Correo</dt>
        <dd className="min-w-0 break-all font-medium">{correo}</dd>
      </dl>
      <div className="border-atenuado border-t p-2">
        <button
          type="button"
          onClick={alCerrarSesion}
          className={cn(
            foco,
            'flex min-h-13 w-full items-center gap-3.5 rounded-sm px-4.5 font-semibold text-15 text-peligro',
          )}
        >
          <Icono d={TRAZOS.salir} />
          Cerrar sesión
        </button>
      </div>
    </Panel>
  )
}
