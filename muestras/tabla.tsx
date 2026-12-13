import { Vacio } from '@/components/estados'
import { type ColumnaTabla, Tabla } from '@/components/tabla'
import { cn } from '@/lib/utils'
import { montar } from './montar'

// Lista de alumnos de ISEE504 02S, de DocSecciones.dc.html.
const CRUDO = `2415210302|Alvarado Ccori, Diego Armando|12 14 13
2415210305|Bendezú Ramos, Lucía Fernanda|16 15 17
2315210411|Castillo Huerta, Kevin Jesús|09 10 08
2415210309|Chávez Llanos, María José|14 13 15
2415210311|Condori Apaza, Brayan Alexis|11 12 10
2415210314|Espinoza Vega, Valeria Sofía|18 17 19
2415210315|Flores Mamani, Jhon Edson|10 09 11
2415210320|Gutiérrez Salas, Camila Andrea|15 16 14
2415210322|Huamán Torres, Renzo Gabriel|13 11 12
2415210324|Huaringa Poma, Milagros Isabel|17 15 16
2315210428|Lázaro Quiroz, Sebastián|08 11 09
2415210327|Mendoza Ccahuana, Angie Paola|14 16 15
2415210330|Nolasco Rivas, Jorge Luis|12 10 13
2415210333|Palomino Yupanqui, Nicole|16 18 17
2415210335|Pérez Arana, Anthony Josué|11 13 12
2415210318|Quispe Huamán, Alejandra|13 08 12
2415210338|Ramírez Ochoa, Daniela|15 14 16
2415210341|Rojas Inga, Fabricio|10 12 11
2415210344|Salazar Cueva, Ximena|17 16 18
2315210447|Tello Barrientos, Gianfranco|09 11 10
2415210350|Vargas Chuquimango, Rosa Elena|14 15 13
2415210353|Zevallos Ponce, Luis Miguel|12 13 14`

const SESIONES = 27

type Alumno = {
  n: number
  codigo: string
  nombre: string
  notas: string[]
  promedio: number
  faltas: number
}

const alumnos: Alumno[] = CRUDO.split('\n')
  .map((linea) => {
    const [codigo, nombre, notas] = linea.split('|')
    const us = notas.split(' ')
    return {
      n: 0,
      codigo,
      nombre,
      notas: us,
      promedio: us.reduce((s, v) => s + Number(v), 0) / us.length,
      faltas: [...codigo].reduce((s, c) => s + Number(c), 0) % 4,
    }
  })
  .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  .map((a, i) => ({ ...a, n: i + 1 }))

function Nota({ valor, desaprueba }: { valor: string; desaprueba: boolean }) {
  return (
    <span className={desaprueba ? 'text-peligro' : 'text-nota-aprobada'}>
      {valor}
      {desaprueba && <span className="sr-only"> desaprobatoria</span>}
    </span>
  )
}

const centro = (texto: string) => () => (
  <span className="block text-center">{texto}</span>
)

const columnas: ColumnaTabla<Alumno>[] = [
  {
    id: 'n',
    header: () => <span className="block text-right">N.º</span>,
    cell: ({ row }) => (
      <span className="block text-right text-texto-2 tabular-nums">
        {row.original.n}
      </span>
    ),
  },
  {
    accessorKey: 'codigo',
    header: 'Código',
    cell: ({ row }) => (
      <span className="tabular-nums">{row.original.codigo}</span>
    ),
  },
  {
    accessorKey: 'nombre',
    header: 'Apellidos y nombres',
    cell: ({ row }) => (
      <span className="font-medium">{row.original.nombre}</span>
    ),
  },
  ...['U1', 'U2', 'U3'].map(
    (u, i): ColumnaTabla<Alumno> => ({
      id: u,
      header: centro(u),
      cell: ({ row }) => {
        const v = row.original.notas[i]
        return (
          <span className="block text-center font-semibold tabular-nums">
            <Nota valor={v} desaprueba={Number(v) < 11} />
          </span>
        )
      },
    }),
  ),
  {
    id: 'promedio',
    header: centro('Promedio parcial'),
    cell: ({ row }) => (
      <span className="block text-center font-bold tabular-nums">
        <Nota
          valor={row.original.promedio.toFixed(1)}
          desaprueba={row.original.promedio < 10.5}
        />
      </span>
    ),
  },
  {
    id: 'faltas',
    header: centro('Faltas'),
    cell: ({ row }) => (
      <span
        className={cn(
          'block text-center tabular-nums',
          row.original.faltas >= 3 && 'font-bold text-peligro',
        )}
      >
        {row.original.faltas}
      </span>
    ),
  },
  {
    id: 'asistencia',
    header: () => <span className="block text-right">Asistencia</span>,
    cell: ({ row }) => (
      <span className="block text-right tabular-nums">
        {Math.round(((SESIONES - row.original.faltas) / SESIONES) * 100)} %
      </span>
    ),
  },
]

const tarjeta = 'rounded-lg border border-borde bg-superficie'
const titulo = 'Lista de alumnos · ISEE504 Sistemas Digitales 02S'

montar(
  <main className="flex flex-col gap-7 p-8 max-lg:p-4">
    <section className={tarjeta}>
      <h2 className="border-borde border-b px-5.5 py-4 font-semibold text-16 text-marino">
        {titulo}
      </h2>
      <Tabla
        columnas={columnas}
        datos={alumnos}
        titulo={titulo}
        vacio={<Vacio mensaje="Ningún alumno coincide." />}
        destacada={(a) => a.n === 2}
      />
    </section>
    <section className={tarjeta}>
      <h2 className="border-borde border-b px-5.5 py-4 font-semibold text-16 text-marino">
        Sin datos
      </h2>
      <Tabla
        columnas={columnas}
        datos={[]}
        titulo="Lista vacía"
        vacio={<Vacio mensaje="Ningún alumno coincide con «Zúñiga»." />}
      />
    </section>
  </main>,
)
