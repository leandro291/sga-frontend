import { type ColumnaTabla, Tabla } from '@/components/tabla'
import { textoHora } from '@/utils/horario'
import type { Clase } from './detalle-clase'

// `Tabla` no parte líneas: curso, aula y docente sí, para que quepa también en una hoja.
function columnasDe(alElegir?: (id: string) => void): ColumnaTabla<Clase>[] {
  return [
    {
      id: 'curso',
      header: 'Curso',
      cell: ({ row }) => {
        const { id, curso } = row.original
        const texto = (
          <>
            <span className="font-semibold text-marino-2 tabular-nums">
              {curso.codigo}
            </span>{' '}
            · {curso.nombre}
          </>
        )
        if (!alElegir)
          return <span className="whitespace-normal font-medium">{texto}</span>
        return (
          <button
            type="button"
            onClick={() => alElegir(id)}
            className="min-h-11 cursor-pointer whitespace-normal rounded-sm text-left font-medium focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2"
          >
            {texto}
          </button>
        )
      },
    },
    {
      id: 'seccion',
      header: 'Sección',
      cell: ({ row }) => row.original.curso.seccion,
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
      id: 'docente',
      header: 'Docente',
      cell: ({ row }) => (
        <span className="whitespace-normal">{row.original.curso.docente}</span>
      ),
    },
  ]
}

/** Una fila por clase. Sin `alElegir` (al imprimir) el curso es solo texto. */
export function ListaClases({
  clases,
  alElegir,
}: {
  clases: Clase[]
  alElegir?: (id: string) => void
}) {
  return (
    <Tabla
      columnas={columnasDe(alElegir)}
      datos={clases}
      titulo="Lista de clases"
      vacio={null}
    />
  )
}
