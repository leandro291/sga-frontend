import { Link, type LinkProps } from '@tanstack/react-router'
import { TIPOS } from '@/components/horario-semanal'
import type { components } from '@/lib/api/schema'
import { foco } from '@/utils/estilos'
import { textoAula, textoHora } from '@/utils/horario'

type Seccion = components['schemas']['SeccionDelDocente']

/** Un bloque de la semana del docente con su sección. */
export type ClaseDocente = {
  id: string
  seccion: Seccion
  bloque: Seccion['bloques'][number]
}

/** Las pantallas que ya existen; sin una, ese acceso sale atenuado y sin enlace. */
export type RutasClase = {
  asistencia?: LinkProps['to']
  notas?: LinkProps['to']
  material?: LinkProps['to']
}

// Fila de 48 px en la hoja y de 52 con chevron en el panel (`xl`).
const ACCESO =
  'flex min-h-12 items-center justify-center rounded-lg border px-4 font-semibold text-15 xl:min-h-13 xl:justify-between'

function Acceso({
  texto,
  ruta,
  seccion,
}: {
  texto: string
  ruta?: LinkProps['to']
  // Las pantallas con selector de sección abren en la elegida (`?seccion=`).
  seccion?: number
}) {
  if (!ruta)
    return (
      <p className={`${ACCESO} border-borde bg-atenuado text-texto-2`}>
        <span>
          {texto}
          <span className="font-normal"> · Disponible pronto</span>
        </span>
      </p>
    )
  return (
    <Link
      to={ruta}
      search={seccion === undefined ? undefined : { seccion }}
      className={`${ACCESO} border-borde-campo text-marino ${foco}`}
    >
      {texto}
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="max-xl:hidden"
      >
        <path d="M9 6l6 6-6 6" />
      </svg>
    </Link>
  )
}

/**
 * Datos de una clase del docente y sus accesos: van en el panel (desde `xl`) y en
 * la hoja (por debajo). `alumnos` es el total de la sección (también en un bloque
 * de grupo); sin él, «—».
 */
export function DetalleClaseDocente({
  clase: { seccion, bloque },
  alumnos,
  rutas,
  idTitulo,
}: {
  clase: ClaseDocente
  alumnos?: number
  rutas: RutasClase
  idTitulo?: string
}) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <p className="font-semibold text-15 text-marino-2 tabular-nums">
          {seccion.curso_codigo} · ({bloque.tipo}) {TIPOS[bloque.tipo].largo}
        </p>
        <h3 id={idTitulo} className="font-bold text-18 text-marino xl:text-20">
          {seccion.curso_nombre}
        </h3>
      </div>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-4 gap-y-2 text-15">
        <dt className="text-texto-2">Horario</dt>
        <dd className="font-medium tabular-nums">{textoHora(bloque)}</dd>
        <dt className="text-texto-2">Aula</dt>
        <dd className="font-medium">{bloque.aula}</dd>
        <dt className="text-texto-2">Sección</dt>
        <dd className="font-medium tabular-nums">{seccion.seccion}</dd>
        <dt className="text-texto-2">Grupo</dt>
        <dd className="font-medium tabular-nums">{bloque.grupo ?? '—'}</dd>
        <dt className="text-texto-2">Alumnos de la sección</dt>
        <dd className="font-medium tabular-nums">{alumnos ?? '—'}</dd>
        <dt className="text-texto-2">Clase virtual</dt>
        <dd className="font-medium">
          {seccion.enlace_clase ? (
            <a
              href={seccion.enlace_clase}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-11 items-center rounded-sm font-semibold text-accion hover:text-marino-2 ${foco}`}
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
          Todas las sesiones de la sección
        </h4>
        <ul className="flex flex-col gap-1 text-15 tabular-nums">
          {seccion.bloques.map((b) => (
            <li key={`${b.tipo}-${b.dia}-${b.inicio}-${b.grupo}`}>
              {textoHora(b)} · {textoAula(b)}
            </li>
          ))}
        </ul>
      </div>
      <nav
        aria-label="Esta sección en otras ventanas"
        className="flex flex-col gap-2 xl:gap-2.5"
      >
        <Acceso
          texto="Tomar asistencia"
          ruta={rutas.asistencia}
          seccion={seccion.id}
        />
        <Acceso
          texto="Registro de Notas"
          ruta={rutas.notas}
          seccion={seccion.id}
        />
        <Acceso
          texto="Material de clase"
          ruta={rutas.material}
          seccion={seccion.id}
        />
      </nav>
    </>
  )
}
