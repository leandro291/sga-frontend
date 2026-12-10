import { Link, type LinkProps } from '@tanstack/react-router'
import { DIAS } from '@/components/horario-semanal'
import { type ColumnaTabla, Tabla } from '@/components/tabla'
import { Tarjeta } from '@/components/tarjeta'
import type { components } from '@/lib/api/schema'
import { foco } from '@/utils/estilos'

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

// `dias` va de 1 (lunes) a 7.
const textoDias = (dias: number[]) => dias.map((d) => DIAS[d - 1]).join(', ')

const nombre = (s: Seccion) => `${s.curso_nombre} ${s.seccion}`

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
      aria-label={`${texto} de ${nombre(seccion)}`}
      className={`inline-flex min-h-11 items-center rounded-sm font-semibold text-accion hover:text-marino-2 ${foco}`}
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
      cell: ({ row }) => (
        <span className="font-medium">{row.original.curso_nombre}</span>
      ),
    },
    { accessorKey: 'seccion', header: 'Sección' },
    {
      id: 'dias',
      header: 'Días',
      cell: ({ row }) => (
        <span className="text-texto-2">{textoDias(row.original.dias)}</span>
      ),
    },
    ...ACCESOS.map(
      ([clave, texto]): ColumnaTabla<Seccion> => ({
        id: clave,
        header: texto,
        cell: ({ row }) => (
          <Acceso texto={texto} ruta={rutas[clave]} seccion={row.original} />
        ),
      }),
    ),
  ]
}

/** Las secciones del docente: tabla en escritorio y una tarjeta por sección en el celular. */
export function MisSecciones({
  secciones,
  rutas,
  className,
}: {
  secciones: Seccion[]
  rutas: RutasDocente
  className?: string
}) {
  return (
    <Tarjeta id="w-sec" titulo="Mis secciones" className={className}>
      {secciones.length === 0 ? (
        <p className="p-4 text-15 text-texto-2 lg:px-8 lg:py-6">
          No tienes secciones este periodo.
        </p>
      ) : (
        <>
          <div className="max-lg:hidden">
            <Tabla
              columnas={columnasDe(rutas)}
              datos={secciones}
              titulo="Secciones del periodo"
              vacio={null}
            />
          </div>
          <ul className="lg:hidden">
            {secciones.map((s) => (
              <li
                key={s.id}
                className="flex flex-col gap-1 border-atenuado border-t px-4 py-3 first:border-t-0"
              >
                <h3 className="font-bold text-16">{s.curso_nombre}</h3>
                <p className="text-14 text-texto-2">
                  Sección {s.seccion} · {textoDias(s.dias)}
                </p>
                <ul aria-label="Accesos" className="flex flex-wrap gap-x-6">
                  {ACCESOS.map(([clave, texto]) => (
                    <li key={clave}>
                      <Acceso texto={texto} ruta={rutas[clave]} seccion={s} />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </>
      )}
    </Tarjeta>
  )
}
