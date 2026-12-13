import { Link, type LinkProps } from '@tanstack/react-router'
import { type ColumnaTabla, Tabla } from '@/components/tabla'
import { Tarjeta } from '@/components/tarjeta'
import type { components } from '@/lib/api/schema'
import { foco } from '@/utils/estilos'
import { textoHora } from '@/utils/horario'

type Seccion = components['schemas']['SeccionDelDocente']

/** Las rutas que ya existen; sin una, ese acceso sale atenuado y sin enlace. */
export type RutasDocente = {
  notas?: LinkProps['to']
  asistencia?: LinkProps['to']
  material?: LinkProps['to']
}

const ACCESOS = [
  ['notas', 'Notas'],
  ['asistencia', 'Asistencia'],
  ['material', 'Material'],
] as const

function Acceso({
  texto,
  ruta,
  seccion,
}: {
  texto: string
  ruta?: LinkProps['to']
  seccion: Seccion
}) {
  // El nombre accesible empieza con el texto visible (WCAG 2.5.3).
  return ruta ? (
    <Link
      to={ruta}
      aria-label={`${texto} de ${seccion.curso_nombre} ${seccion.seccion}`}
      className={`inline-flex min-h-11 items-center rounded-sm text-accion hover:text-marino-2 ${foco}`}
    >
      {texto}
    </Link>
  ) : (
    <span className="inline-flex min-h-11 items-center text-texto-2">
      {texto}
      <span className="sr-only"> (disponible pronto)</span>
    </span>
  )
}

function columnasDe(rutas: RutasDocente): ColumnaTabla<Seccion>[] {
  return [
    {
      id: 'curso',
      header: 'Curso',
      cell: ({ row: { original: s } }) => (
        <span className="flex min-w-64 flex-col gap-0.5 whitespace-normal py-4 tabular-nums">
          <span className="font-semibold">
            <span className="text-marino-2">{s.curso_codigo}</span> ·{' '}
            {s.curso_nombre}
          </span>
          <span className="text-texto-2">Sección {s.seccion}</span>
        </span>
      ),
    },
    {
      id: 'horario',
      header: 'Horario',
      cell: ({ row }) => (
        <span className="flex flex-col gap-1 py-4 tabular-nums">
          {row.original.bloques.map((b) => (
            <span key={`${b.dia}-${b.inicio}`}>
              {textoHora(b)} · {b.aula}
            </span>
          ))}
        </span>
      ),
    },
    {
      id: 'abrir',
      header: 'Abrir',
      cell: ({ row }) => (
        <span className="flex gap-4 py-1 font-semibold">
          {ACCESOS.map(([clave, texto]) => (
            <Acceso
              key={clave}
              texto={texto}
              ruta={rutas[clave]}
              seccion={row.original}
            />
          ))}
        </span>
      ),
    },
  ]
}

/** Las secciones del docente en una tabla (solo escritorio: el celular usa `NotasUnidad4`). */
export function MisSecciones({
  periodo,
  secciones,
  rutas,
  className,
}: {
  periodo: string | null
  secciones: Seccion[]
  rutas: RutasDocente
  className?: string
}) {
  return (
    <Tarjeta
      id="w-sec"
      titulo={periodo ? `Mis secciones · ${periodo}` : 'Mis secciones'}
      className={className}
    >
      {secciones.length === 0 ? (
        <p className="p-4 text-15 text-texto-2 lg:px-8 lg:py-6">
          No tienes secciones este periodo.
        </p>
      ) : (
        // `align-top`: como el lienzo, el texto de cada celda arranca arriba.
        // El foco de la región va por dentro: la tarjeta recorta lo que sale.
        <div className="[&>section:focus-visible]:-outline-offset-2 [&_td]:align-top">
          <Tabla
            columnas={columnasDe(rutas)}
            datos={secciones}
            titulo="Secciones del periodo"
            vacio={null}
          />
        </div>
      )}
    </Tarjeta>
  )
}
