import { type RefObject, useState } from 'react'
import { cn } from '@/lib/utils'
import type { Dialogo } from '../hooks/use-dialogo'
import { type Carpeta, filtrar, INICIO } from '../utils/catalogo'
import { Destino, foco, focoOscuro, Icono, modal, TRAZOS } from './base'

export function MenuAplicacion({
  dialogo,
  carpetas,
  columnas,
  filtro,
  ejemplo,
}: {
  dialogo: Dialogo
  carpetas: Carpeta[]
  columnas: 2 | 3
  filtro: RefObject<HTMLInputElement | null>
  ejemplo: string
}) {
  const [consulta, setConsulta] = useState('')
  const q = consulta.trim()
  const visibles = filtrar(carpetas, q)

  return (
    <dialog
      {...dialogo.props}
      onClose={() => {
        dialogo.props.onClose()
        setConsulta('')
      }}
      id="sga-menu"
      aria-labelledby="sga-menu-titulo"
      className={cn(
        modal,
        'inset-x-4 top-13.5 max-h-3/4 w-auto max-w-220 overflow-y-auto rounded-xl shadow-2xl shadow-marino/20 backdrop:bg-texto/20',
      )}
    >
      <div className="flex items-center gap-3 bg-marino py-4 pr-5 pl-7.5 text-fondo">
        <h2
          id="sga-menu-titulo"
          className="min-w-0 flex-1 font-bold text-22 tracking-tight"
        >
          {q ? `Ventanas que coinciden con «${q}»` : 'Menú Aplicación'}
        </h2>
        <Destino
          ventana={INICIO}
          alIr={dialogo.cerrar}
          className={cn(
            focoOscuro,
            'flex h-11 items-center gap-2.5 rounded-md border-transparent border-b-3 px-4 font-semibold text-15 hover:bg-fondo/10 aria-[current=page]:border-resalte aria-[current=page]:bg-fondo/15 aria-[current=page]:font-bold',
          )}
        >
          <Icono d={INICIO.icono} />
          {INICIO.titulo}
        </Destino>
        <button
          type="button"
          onClick={dialogo.cerrar}
          className={cn(
            focoOscuro,
            'flex h-11 items-center gap-2 rounded-md border border-fondo/30 px-4 font-semibold text-15 hover:bg-fondo/10',
          )}
        >
          <Icono d={TRAZOS.cerrar} tamano={16} grosor={2} />
          Cerrar
        </button>
      </div>

      <div className="px-7.5 pt-6">
        <label className="flex h-11 items-center gap-2.5 rounded-md border border-borde-campo bg-fondo px-4.5 text-texto-2 focus-within:outline-2 focus-within:outline-accion focus-within:outline-offset-2">
          <Icono d={TRAZOS.buscar} tamano={16} />
          <input
            ref={filtro}
            type="search"
            aria-label="Ir a una ventana"
            placeholder={ejemplo}
            value={consulta}
            onChange={(e) => setConsulta(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-15 text-texto outline-none placeholder:text-texto-2"
          />
        </label>
      </div>

      {visibles.length > 0 && (
        <div
          className={cn(
            'grid gap-x-11 gap-y-7.5 px-7.5 pt-7 pb-8',
            columnas === 2 ? 'grid-cols-2' : 'grid-cols-3',
          )}
        >
          {visibles.map((c) => (
            <nav
              key={c.titulo}
              aria-label={c.titulo}
              className="flex min-w-0 flex-col gap-1"
            >
              <div className="mb-2 ml-3 flex items-center gap-3">
                <h3 className="whitespace-nowrap font-bold text-13 text-texto-2 uppercase tracking-wider">
                  {c.titulo}
                </h3>
                <span aria-hidden="true" className="h-px flex-1 bg-borde" />
              </div>
              {c.ventanas.map((v) => (
                <Destino
                  key={v.id}
                  ventana={v}
                  alIr={dialogo.cerrar}
                  className={cn(
                    'group flex min-h-14 items-center gap-3.5 rounded-lg px-3 font-semibold text-16',
                    v.ruta
                      ? cn(
                          foco,
                          'text-texto transition-colors hover:bg-fondo motion-reduce:transition-none aria-[current=page]:bg-dorado-suave aria-[current=page]:font-bold',
                        )
                      : 'text-texto-2',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-9.5 flex-none items-center justify-center rounded-lg',
                      v.ruta
                        ? 'bg-accion-suave text-marino-2 transition-colors group-hover:bg-accion group-hover:text-superficie group-aria-[current=page]:bg-resalte group-aria-[current=page]:text-marino motion-reduce:transition-none'
                        : 'bg-atenuado text-texto-2',
                    )}
                  >
                    <Icono d={v.icono} tamano={20} />
                  </span>
                  {v.titulo}
                </Destino>
              ))}
            </nav>
          ))}
        </div>
      )}
      {q && visibles.length === 0 && (
        <p className="px-10.5 py-8 text-16 text-texto-2">
          No hay ventanas con «{q}».
        </p>
      )}
    </dialog>
  )
}

/** Versión del celular: a pantalla completa, sin buscador (decisión 9). */
export function MenuMovil({
  dialogo,
  carpetas,
  nombre,
  iniciales,
  rol,
  alCerrarSesion,
}: {
  dialogo: Dialogo
  carpetas: Carpeta[]
  nombre: string
  iniciales: string
  rol: string
  alCerrarSesion: () => void
}) {
  const grupos: Carpeta[] = [{ titulo: '', ventanas: [INICIO] }, ...carpetas]

  return (
    <dialog
      {...dialogo.props}
      id="sga-menu-movil"
      aria-labelledby="sga-menu-movil-titulo"
      className={cn(
        modal,
        'inset-0 h-dvh max-h-none w-full max-w-none flex-col bg-fondo open:flex',
      )}
    >
      <div className="flex h-14 flex-none items-center gap-2 border-borde border-b bg-superficie pr-1 pl-4">
        <h2
          id="sga-menu-movil-titulo"
          className="flex-1 font-bold text-18 text-marino tracking-tight"
        >
          Menú Aplicación
        </h2>
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={dialogo.cerrar}
          className={cn(
            foco,
            'flex size-11 flex-none items-center justify-center rounded-md text-marino',
          )}
        >
          <Icono d={TRAZOS.cerrar} tamano={24} />
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-4 pb-6">
        <div className="flex flex-none items-center gap-3 rounded-lg border border-borde bg-superficie p-4">
          <span
            aria-hidden="true"
            className="flex size-12 flex-none items-center justify-center rounded-full bg-accion-suave font-bold text-16 text-marino-2"
          >
            {iniciales}
          </span>
          <span className="flex min-w-0 flex-col gap-1">
            <span className="font-bold text-16">{nombre}</span>
            <span className="text-15 text-texto-2">{rol}</span>
          </span>
        </div>

        {grupos.map((g) => (
          <nav
            key={g.titulo || INICIO.id}
            aria-label={g.titulo || INICIO.titulo}
            className="flex-none overflow-hidden rounded-lg border border-borde bg-superficie"
          >
            {g.titulo && (
              <div className="flex min-h-12 items-center border-borde border-b px-4">
                <h3 className="font-bold text-16 text-marino">{g.titulo}</h3>
              </div>
            )}
            {g.ventanas.map((v, i) => (
              <Destino
                key={v.id}
                ventana={v}
                alIr={dialogo.cerrar}
                className={cn(
                  'flex min-h-14 items-center gap-3 px-4 py-2',
                  i > 0 && 'border-atenuado border-t',
                  v.ruta
                    ? cn(
                        foco,
                        'text-texto aria-[current=page]:bg-dorado-suave aria-[current=page]:font-bold',
                      )
                    : 'text-texto-2',
                )}
              >
                <Icono
                  d={v.icono}
                  tamano={24}
                  className={v.ruta ? 'text-accion' : undefined}
                />
                <span className="min-w-0 flex-1 font-semibold text-15">
                  {v.titulo}
                </span>
                {v.ruta && (
                  <Icono
                    d={TRAZOS.derecha}
                    tamano={16}
                    grosor={2}
                    className="text-accion"
                  />
                )}
              </Destino>
            ))}
          </nav>
        ))}

        <button
          type="button"
          onClick={alCerrarSesion}
          className={cn(
            foco,
            'flex min-h-12 flex-none items-center justify-center gap-2 rounded-md border border-borde-campo bg-superficie font-semibold text-15 text-texto',
          )}
        >
          <Icono d={TRAZOS.salir} tamano={20} />
          Cerrar sesión
        </button>
      </div>
    </dialog>
  )
}
