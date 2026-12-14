import { Link } from '@tanstack/react-router'
import { type ReactNode, useEffect, useRef } from 'react'
import { ENTRADA_HOJA, foco } from '@/utils/estilos'
import {
  type Curso,
  type CursoVisto,
  cicloDetalle,
  conEstado,
  horasPorSemana,
  lista,
  tipoDeHoras,
} from '../utils/formato'
import { EstadoCurso } from './estado-curso'

const CAJA: Record<Curso['estado'], string> = {
  aprobado: 'bg-exito-suave text-exito',
  cursando: 'bg-dorado-suave text-dorado-texto',
  habilitado: 'bg-accion-suave text-marino-2',
  pendiente: 'bg-fondo text-texto',
}

// Lo que dice el servidor del curso, según su estado: sin prometer matrícula.
function Mensaje({ curso, cursos }: { curso: Curso; cursos: Curso[] }) {
  if (curso.estado === 'aprobado')
    return `Aprobado con ${curso.nota} en el periodo ${curso.periodo}.`
  if (curso.estado === 'cursando') return `En curso en ${curso.periodo}.`
  if (curso.estado === 'habilitado')
    return (
      <>
        No te falta ningún requisito. Para matricularlo debe ser de tu ciclo o
        anterior (o electivo) y tener sección abierta.{' '}
        <Link
          to="/matricula"
          className={`inline-flex min-h-11 items-center rounded-sm font-semibold text-marino-2 ${foco}`}
        >
          Ir a Matrícula
        </Link>
      </>
    )
  const faltan = curso.requisitos.filter(
    (r) => cursos.find((c) => c.codigo === r)?.estado !== 'aprobado',
  )
  const todosCursando = faltan.every(
    (r) => cursos.find((c) => c.codigo === r)?.estado === 'cursando',
  )
  return `Te falta aprobar ${lista(faltan)}${todosCursando ? ' (en curso)' : ''}.`
}

function ListaCursos({
  titulo,
  codigos,
  vacio,
  cursos,
  alElegir,
  borde,
}: {
  titulo: string
  codigos: string[]
  vacio: string
  cursos: CursoVisto[]
  alElegir: (codigo: string) => void
  borde?: boolean
}) {
  return (
    <div
      className={`flex flex-col gap-2.5 ${borde ? 'border-borde border-t pt-4.5' : ''}`}
    >
      <h4 className="font-semibold text-13 text-texto-2 uppercase tracking-wider">
        {titulo}
      </h4>
      {codigos.map((codigo) => {
        const c = cursos.find((k) => k.codigo === codigo)
        return (
          <button
            key={codigo}
            type="button"
            onClick={() => alElegir(codigo)}
            className={`flex min-h-11 items-center justify-between gap-3.5 rounded-lg border border-borde bg-superficie px-3.5 py-1.5 text-left ${foco}`}
          >
            <span className="flex min-w-0 flex-col">
              <span className="font-semibold text-13 text-marino-2 tabular-nums">
                {codigo}
              </span>
              <span className="text-15">{c?.nombre}</span>
            </span>
            {c && conEstado(c) && <EstadoCurso curso={c} />}
          </button>
        )
      })}
      {codigos.length === 0 && <p className="text-15 text-texto-2">{vacio}</p>}
    </div>
  )
}

/**
 * Datos del curso elegido: van en el panel (desde `xl`) y en la hoja (por debajo).
 * «Es requisito de» se arma invirtiendo `requisitos`; los botones cambian el curso.
 * Un curso sin estado (otro plan) no lleva chip ni mensaje.
 */
export function DetalleCurso({
  curso,
  cursos,
  alElegir,
  idTitulo,
}: {
  curso: CursoVisto
  cursos: CursoVisto[]
  alElegir: (codigo: string) => void
  idTitulo?: string
}) {
  const dependientes = cursos
    .filter((c) => c.requisitos.includes(curso.codigo))
    .map((c) => c.codigo)
  return (
    <>
      <div className="flex flex-col gap-2">
        <p className="font-semibold text-15 text-marino-2 tabular-nums">
          {curso.codigo}
        </p>
        <h3 id={idTitulo} className="font-bold text-20 text-marino">
          {curso.nombre}
        </h3>
        {conEstado(curso) && (
          <span className="self-start">
            <EstadoCurso curso={curso} />
          </span>
        )}
      </div>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-4.5 gap-y-2.5 text-15">
        <dt className="text-texto-2">Ciclo</dt>
        <dd className="font-medium tabular-nums">
          {cicloDetalle(curso.ciclo)}
        </dd>
        <dt className="text-texto-2">Condición</dt>
        <dd className="font-medium">
          {curso.condicion === 'electivo' ? 'Electivo' : 'Obligatorio'}
        </dd>
        <dt className="text-texto-2">Créditos</dt>
        <dd className="font-medium tabular-nums">{curso.creditos}</dd>
        <dt className="text-texto-2">Tipo</dt>
        <dd className="font-medium">{tipoDeHoras(curso)}</dd>
        <dt className="text-texto-2">Horas por semana</dt>
        <dd className="font-medium tabular-nums">{horasPorSemana(curso)}</dd>
      </dl>
      {conEstado(curso) && (
        <p
          className={`rounded-lg p-4 text-15 leading-normal ${CAJA[curso.estado]}`}
        >
          <Mensaje curso={curso} cursos={cursos.filter(conEstado)} />
        </p>
      )}
      <ListaCursos
        titulo="Requisitos"
        borde
        codigos={curso.requisitos}
        vacio="Sin requisitos."
        cursos={cursos}
        alElegir={alElegir}
      />
      <ListaCursos
        titulo="Es requisito de"
        codigos={dependientes}
        vacio="Ningún curso del plan."
        cursos={cursos}
        alElegir={alElegir}
      />
    </>
  )
}

/** Desde `xl`: el panel a la derecha de las tablas, con el detalle como `children`. */
export function PanelCurso({
  idTitulo,
  children,
}: {
  idTitulo: string
  children: ReactNode
}) {
  return (
    <aside
      aria-labelledby={idTitulo}
      className="w-80 flex-none self-start overflow-hidden rounded-lg border border-borde bg-superficie max-xl:hidden"
    >
      <div className="flex min-h-13 items-center border-borde border-b px-5.5">
        <h2 id={idTitulo} className="font-semibold text-16 text-marino">
          Detalle del curso
        </h2>
      </div>
      <div aria-live="polite" className="flex flex-col gap-5.5 p-5.5">
        {children}
      </div>
    </aside>
  )
}

/**
 * Bajo `xl`: hoja modal desde abajo con el detalle como `children`. Se monta al
 * abrir y avisa al cerrarse; `idTitulo` es el `id` del título que va dentro.
 */
export function HojaCurso({
  idTitulo,
  alCerrar,
  children,
}: {
  idTitulo: string
  alCerrar: () => void
  children: ReactNode
}) {
  const dialogo = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    dialogo.current?.showModal()
  }, [])

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: con teclado se cierra con Esc.
    <dialog
      ref={dialogo}
      aria-labelledby={idTitulo}
      onClose={alCerrar}
      // Toque en el fondo oscuro: solo ahí el destino es el propio diálogo.
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
      className={`m-0 mt-auto max-h-11/12 w-full max-w-none overscroll-contain rounded-t-2xl bg-superficie p-0 text-texto shadow-2xl backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-texto/50 ${ENTRADA_HOJA}`}
    >
      <span
        aria-hidden="true"
        className="mx-auto mt-2 block h-1 w-10 rounded-xs bg-borde"
      />
      <div className="flex flex-col gap-5 p-4">
        {children}
        <button
          type="button"
          onClick={() => dialogo.current?.close()}
          className={`h-12 flex-none rounded-lg border border-borde-campo bg-superficie font-semibold text-15 ${foco}`}
        >
          Cerrar
        </button>
      </div>
    </dialog>
  )
}
