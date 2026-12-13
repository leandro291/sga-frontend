import { type ColumnaTabla, Tabla } from '@/components/tabla'
import { botonDeFila } from '@/utils/estilos'
import { textoHora } from '@/utils/horario'
import type { ClaseDocente } from './detalle-clase-docente'

// `Tabla` no parte líneas: el curso y el aula sí, para que quepan en la pantalla.
function columnasDe(
  alumnos: Record<number, number> | undefined,
  alElegir: (id: string) => void,
): ColumnaTabla<ClaseDocente>[] {
  return [
    {
      id: 'curso',
      header: 'Curso',
      cell: ({ row: { original: c } }) => (
        <button
          type="button"
          onClick={() => alElegir(c.id)}
          className={`min-h-11 whitespace-normal rounded-sm text-left font-medium ${botonDeFila}`}
        >
          <span className="font-semibold text-marino-2 tabular-nums">
            {c.seccion.curso_codigo}
          </span>{' '}
          · {c.seccion.curso_nombre}
        </button>
      ),
    },
    {
      id: 'seccion',
      header: 'Sección',
      cell: ({ row }) => row.original.seccion.seccion,
    },
    {
      id: 'grupo',
      header: 'Grupo',
      cell: ({ row }) => row.original.bloque.grupo ?? '—',
    },
    {
      id: 'horario',
      header: 'Horario',
      cell: ({ row }) => (
        <span className="tabular-nums">{textoHora(row.original.bloque)}</span>
      ),
    },
    {
      id: 'aula',
      header: 'Aula',
      cell: ({ row }) => (
        <span className="whitespace-normal">{row.original.bloque.aula}</span>
      ),
    },
    {
      id: 'alumnos',
      header: 'Alumnos',
      cell: ({ row }) => (
        <span className="tabular-nums">
          {alumnos?.[row.original.seccion.id] ?? '—'}
        </span>
      ),
    },
  ]
}

/** Una fila por clase; pulsar el curso abre su detalle. `alumnos` es por id de sección. */
export function ListaClasesDocente({
  clases,
  alumnos,
  alElegir,
}: {
  clases: ClaseDocente[]
  alumnos?: Record<number, number>
  alElegir: (id: string) => void
}) {
  return (
    <Tabla
      columnas={columnasDe(alumnos, alElegir)}
      datos={clases}
      titulo="Lista de clases"
      vacio={null}
      clicable
    />
  )
}
