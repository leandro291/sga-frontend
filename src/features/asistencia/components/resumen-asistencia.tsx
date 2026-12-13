import { createContext, useContext, useId, useState } from 'react'
import { ChipEstado } from '@/components/chip-estado'
import { type ColumnaTabla, Tabla } from '@/components/tabla'
import type { components } from '@/lib/api/schema'
import { foco } from '@/utils/estilos'
import { SEMANAS, ventanaInicial } from '../utils/semanas'
import {
  LeyendaMarcas,
  NavegadorSemanas,
  RejillaSemanas,
} from './rejilla-semanas'

type Seccion = components['schemas']['SeccionAsistencia']

const SEMANAS_CELULAR = 6

// Número alineado a la derecha: `Tabla` alinea el texto a la izquierda.
const numero = (texto: string) => (
  <span className="block text-right tabular-nums">{texto}</span>
)

// El curso elegido llega por contexto y no por las columnas: si cambiaran, la tabla
// repintaría el botón y el foco se perdería al elegir.
const Eleccion = createContext<{
  elegida: string | undefined
  alElegir: (codigo: string) => void
}>({ elegida: undefined, alElegir: () => {} })

function BotonCurso({ seccion: s }: { seccion: Seccion }) {
  const { elegida, alElegir } = useContext(Eleccion)
  const si = s.curso_codigo === elegida
  return (
    <button
      type="button"
      aria-current={si}
      onClick={() => alElegir(s.curso_codigo)}
      className={`min-h-11 min-w-64 cursor-pointer whitespace-normal rounded-md px-2 py-1.5 text-left font-medium text-texto ${si ? 'bg-dorado-suave' : ''} ${foco}`}
    >
      <span className="font-semibold text-marino-2 tabular-nums">
        {s.curso_codigo}
      </span>{' '}
      · {s.curso_nombre}
    </button>
  )
}

function columnasDe(): ColumnaTabla<Seccion>[] {
  const contador = (clave: 'A' | 'T' | 'J', header: string) => ({
    id: clave,
    header: () => numero(header),
    cell: ({ row }: { row: { original: Seccion } }) =>
      numero(String(row.original.totales[clave])),
  })
  return [
    {
      id: 'curso',
      header: 'Curso',
      cell: ({ row }) => (
        <span className="flex items-center gap-3">
          <BotonCurso seccion={row.original} />
          {row.original.inhabilitado && (
            <ChipEstado tono="peligro">Inhabilitado</ChipEstado>
          )}
        </span>
      ),
    },
    { accessorKey: 'seccion', header: 'Sección' },
    {
      id: 'programadas',
      header: () => numero('Sesiones'),
      cell: ({ row }) => numero(String(row.original.programadas)),
    },
    contador('A', 'Asistió'),
    contador('T', 'Tardanza'),
    {
      id: 'F',
      header: () => numero('Falta'),
      cell: ({ row }) => {
        const faltas = row.original.totales.F
        return (
          <span
            className={`block text-right tabular-nums ${faltas ? 'font-bold text-peligro' : ''}`}
          >
            {faltas}
          </span>
        )
      },
    },
    contador('J', 'Justificada'),
    {
      id: 'porcentaje',
      header: () => numero('Asistencia'),
      cell: ({ row }) => (
        <span className="block text-right font-semibold tabular-nums">
          {row.original.porcentaje} %
        </span>
      ),
    },
  ]
}

const COLUMNAS = columnasDe()

function Tarjeta({
  seccion: s,
  desde,
  semanaActual,
}: {
  seccion: Seccion
  desde: number
  semanaActual: number | null
}) {
  const id = useId()
  const { A, T, F, J } = s.totales
  return (
    <article
      aria-labelledby={id}
      className="flex flex-col gap-3 rounded-lg border border-borde bg-superficie p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h3 id={id} className="font-semibold text-15">
            {s.curso_nombre}
          </h3>
          <p className="text-13 text-texto-2 tabular-nums">
            <span className="font-semibold text-marino-2">
              {s.curso_codigo}
            </span>{' '}
            · {s.porcentaje} % de asistencia
          </p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <ChipEstado tono={F ? 'peligro' : 'exito'}>
            {F === 0 ? 'Sin faltas' : F === 1 ? '1 falta' : `${F} faltas`}
          </ChipEstado>
          {s.inhabilitado && (
            <ChipEstado tono="peligro">Inhabilitado</ChipEstado>
          )}
        </div>
      </div>
      <p className="text-13 text-texto-2 tabular-nums">
        <span aria-hidden="true">
          A {A} · T {T} · F {F} · J {J}
        </span>
        <span className="sr-only">
          Asistió {A}, tardanza {T}, falta {F}, justificada {J}
        </span>
      </p>
      <RejillaSemanas
        bloques={s.bloques}
        desde={desde}
        tamano={SEMANAS_CELULAR}
        semanaActual={semanaActual}
      />
    </article>
  )
}

/**
 * «Mis secciones · semana N de 16»: tabla en escritorio (la fila elige el curso, que
 * muestra su cuadrícula debajo) y una tarjeta por curso, con su cuadrícula, en el celular.
 */
export function ResumenAsistencia({
  secciones,
  semanaActual,
  elegida,
  alElegir,
}: {
  secciones: Seccion[]
  semanaActual: number | null
  /** `curso_codigo` del curso elegido. */
  elegida: string | undefined
  alElegir: (codigo: string) => void
}) {
  const id = useId()
  // Las tarjetas del celular comparten la ventana de semanas.
  const [desde, setDesde] = useState(() =>
    ventanaInicial(semanaActual, SEMANAS_CELULAR),
  )
  return (
    <>
      <section
        aria-labelledby={id}
        className="overflow-hidden rounded-lg border border-borde bg-superficie max-lg:hidden"
      >
        <h2
          id={id}
          className="flex h-13 items-center border-borde border-b px-5.5 font-semibold text-16 text-marino"
        >
          Mis secciones
          {semanaActual && ` · semana ${semanaActual} de ${SEMANAS}`}
        </h2>
        <Eleccion value={{ elegida, alElegir }}>
          <Tabla
            columnas={COLUMNAS}
            datos={secciones}
            titulo="Mis secciones"
            vacio={null}
          />
        </Eleccion>
      </section>

      <section
        aria-label="Mis secciones"
        className="flex flex-col gap-3 p-3 lg:hidden"
      >
        <div className="flex flex-col gap-3 px-0.5">
          <LeyendaMarcas />
          <NavegadorSemanas
            desde={desde}
            tamano={SEMANAS_CELULAR}
            alCambiar={setDesde}
          />
        </div>
        {secciones.map((s) => (
          <Tarjeta
            key={s.id}
            seccion={s}
            desde={desde}
            semanaActual={semanaActual}
          />
        ))}
      </section>
    </>
  )
}
