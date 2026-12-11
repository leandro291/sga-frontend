import { Link } from '@tanstack/react-router'
import { useEffect, useId, useRef } from 'react'
import { TIPOS } from '@/components/horario-semanal'
import type { components } from '@/lib/api/schema'
import { textoAula, textoHora } from '@/utils/horario'

type Curso = components['schemas']['CursoCursado']

/** Un bloque del horario con su curso. */
export type Clase = {
  id: string
  curso: Curso
  bloque: components['schemas']['BloqueCursado']
}

// Sin `cn`: un `text-15` le quitaría el color al `text-*`.
const FOCO =
  'focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2'

/** Datos de una clase: van en el panel (desde `xl`) y en la hoja (por debajo). */
export function DetalleClase({
  clase: { curso, bloque },
  idTitulo,
}: {
  clase: Clase
  idTitulo?: string
}) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <p className="font-semibold text-15 text-marino-2 tabular-nums">
          {curso.codigo} · ({bloque.tipo}) {TIPOS[bloque.tipo].largo}
        </p>
        <h3 id={idTitulo} className="font-bold text-18 text-marino xl:text-20">
          {curso.nombre}
        </h3>
      </div>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-4 gap-y-2 text-15">
        <dt className="text-texto-2">Horario</dt>
        <dd className="font-medium tabular-nums">{textoHora(bloque)}</dd>
        <dt className="text-texto-2">Aula</dt>
        <dd className="font-medium">{bloque.aula}</dd>
        <dt className="text-texto-2">Sección</dt>
        <dd className="font-medium tabular-nums">{curso.seccion}</dd>
        <dt className="text-texto-2">Grupo</dt>
        <dd className="font-medium tabular-nums">{bloque.grupo ?? '—'}</dd>
        <dt className="text-texto-2">Docente</dt>
        <dd className="font-medium">{curso.docente}</dd>
        <dt className="text-texto-2">Clase virtual</dt>
        <dd className="font-medium">
          {curso.enlace_clase ? (
            <a
              href={curso.enlace_clase}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-11 items-center rounded-sm font-semibold text-accion hover:text-marino-2 ${FOCO}`}
            >
              Entrar al aula virtual
            </a>
          ) : (
            <span className="text-texto-2">Sin enlace</span>
          )}
        </dd>
      </dl>
      <div className="flex flex-col gap-2 border-borde border-t pt-4">
        <h4 className="font-bold text-15 text-marino xl:font-semibold xl:text-13 xl:text-texto-2 xl:uppercase xl:tracking-wider">
          Todas las sesiones del curso
        </h4>
        <ul className="flex flex-col gap-1 text-15 tabular-nums">
          {curso.horario.map((b) => (
            <li key={`${b.tipo}-${b.dia}-${b.inicio}`}>
              {textoHora(b)} · {textoAula(b)}
            </li>
          ))}
        </ul>
      </div>
      {/* Botón azul en la hoja; enlace al pie en el panel (`xl`). */}
      <Link
        to="/material"
        search={{ curso: curso.codigo }}
        className={`flex h-12 flex-none items-center justify-center rounded-lg bg-accion font-semibold text-15 text-superficie hover:bg-marino-2 xl:h-11 xl:justify-start xl:rounded-sm xl:bg-transparent xl:text-accion xl:hover:bg-transparent xl:hover:text-marino-2 ${FOCO}`}
      >
        Ver sílabo y material
      </Link>
    </>
  )
}

/** Bajo `xl`: hoja modal desde abajo. Se monta al abrir y avisa al cerrarse. */
export function HojaClase({
  clase,
  alCerrar,
}: {
  clase: Clase
  alCerrar: () => void
}) {
  const dialogo = useRef<HTMLDialogElement>(null)
  const titulo = useId()

  useEffect(() => {
    dialogo.current?.showModal()
  }, [])

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: con teclado se cierra con Esc.
    <dialog
      ref={dialogo}
      aria-labelledby={titulo}
      onClose={alCerrar}
      // Toque en el fondo oscuro: solo ahí el destino es el propio diálogo.
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
      className="m-0 mt-auto max-h-11/12 w-full max-w-none overscroll-contain rounded-t-2xl bg-superficie p-0 text-texto shadow-2xl backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-texto/50"
    >
      {/* Tirador: solo adorno, la hoja no se arrastra. */}
      <span
        aria-hidden="true"
        className="mx-auto mt-2 block h-1 w-10 rounded-xs bg-borde"
      />
      <div className="flex flex-col gap-4 p-4">
        <DetalleClase clase={clase} idTitulo={titulo} />
        <button
          type="button"
          onClick={() => dialogo.current?.close()}
          className={`h-12 flex-none rounded-lg border border-borde-campo bg-superficie font-semibold text-15 ${FOCO}`}
        >
          Cerrar
        </button>
      </div>
    </dialog>
  )
}
