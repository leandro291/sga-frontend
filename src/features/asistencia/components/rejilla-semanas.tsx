import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import type { components } from '@/lib/api/schema'
import { foco } from '@/utils/estilos'
import { textoDiaCorto } from '@/utils/fecha'
import { textoHora } from '@/utils/horario'
import {
  esExtremo,
  moverVentana,
  semanasDe,
  ventanaInicial,
} from '../utils/semanas'

type Bloque = components['schemas']['BloqueDeAlumno']
type Marca = NonNullable<Bloque['semanas'][number]['marca']>

// Cada marca con su letra, nunca solo color. `texto` es lo que lee el lector de pantalla.
const MARCAS: Record<
  Marca,
  {
    texto: string
    leyenda: string
    fondo: string
    borde: string
    letra: string
  }
> = {
  A: {
    texto: 'asistió',
    leyenda: 'Asistió',
    fondo: 'bg-exito-suave text-exito',
    borde: 'border-exito-suave',
    letra: 'text-exito',
  },
  T: {
    texto: 'tardanza',
    leyenda: 'Tardanza',
    fondo: 'bg-aviso-suave text-aviso',
    borde: 'border-aviso-suave',
    letra: 'text-aviso',
  },
  F: {
    texto: 'falta',
    leyenda: 'Falta',
    fondo: 'bg-peligro-suave text-peligro',
    borde: 'border-peligro-suave',
    letra: 'text-peligro',
  },
  J: {
    texto: 'justificada',
    leyenda: 'Justificada',
    fondo: 'bg-accion-suave text-marino-2',
    borde: 'border-accion-suave',
    letra: 'text-marino-2',
  },
}

function Celda({ semana }: { semana: Bloque['semanas'][number] }) {
  const { marca, ahora } = semana
  // `ahora` viene del reloj del servidor: puede llegar con marca ya puesta.
  const texto = marca
    ? MARCAS[marca].texto + (ahora ? ', clase en curso' : '')
    : ahora
      ? 'clase en curso, aún sin registrar'
      : 'sin registrar'
  const etiqueta = `Semana ${semana.semana}, ${textoDiaCorto(semana.fecha)}: ${texto}`
  const estilo = marca
    ? MARCAS[marca].fondo
    : ahora
      ? 'bg-superficie text-marino'
      : 'bg-superficie text-texto-2'
  const borde = ahora
    ? 'border-2 border-resalte'
    : marca
      ? `border ${MARCAS[marca].borde}`
      : 'border border-borde border-dashed'
  return (
    <li>
      <span
        role="img"
        aria-label={etiqueta}
        title={etiqueta}
        className={`flex h-11 items-center justify-center rounded-md font-bold text-13 ${estilo} ${borde}`}
      >
        {marca ?? (ahora ? 'Ahora' : '·')}
      </span>
    </li>
  )
}

/**
 * Una fila por bloque y una celda por semana de la ventana `desde` (`tamano` semanas).
 * En el celular la etiqueta del bloque va sobre sus celdas.
 */
export function RejillaSemanas({
  bloques,
  desde,
  tamano,
  semanaActual,
}: {
  bloques: Bloque[]
  desde: number
  tamano: number
  semanaActual: number | null
}) {
  const semanas = semanasDe(desde, tamano)
  // Las columnas dependen de la ventana (8 o 6): no caben en una clase fija.
  const columnas = { gridTemplateColumns: `repeat(${tamano}, minmax(0, 1fr))` }
  return (
    <ul aria-label="Asistencia por bloque" className="flex flex-col gap-2">
      <li aria-hidden="true" className="flex gap-3">
        <span className="w-64 flex-none max-lg:hidden" />
        <ol className="grid flex-1 gap-1" style={columnas}>
          {semanas.map((n) => (
            <li
              key={n}
              className={`border-b-3 pb-1 text-center text-13 tabular-nums ${n === semanaActual ? 'border-resalte font-bold text-marino' : 'border-transparent text-texto-2'}`}
            >
              Sem {n}
            </li>
          ))}
        </ol>
      </li>
      {bloques.map((b) => (
        <li
          key={b.horario_id}
          className="flex flex-col gap-1.5 lg:flex-row lg:items-center lg:gap-3"
        >
          <span className="text-13 text-texto-2 tabular-nums lg:w-64 lg:flex-none lg:font-medium lg:text-15 lg:text-texto">
            {textoHora(b)}
            {b.grupo && ` · Grupo ${b.grupo}`}
          </span>
          <ol className="grid flex-1 gap-1" style={columnas}>
            {b.semanas
              .filter((s) => semanas.includes(s.semana))
              .map((s) => (
                <Celda key={s.semana} semana={s} />
              ))}
          </ol>
        </li>
      ))}
    </ul>
  )
}

const FLECHA = `flex h-11 w-11 flex-none items-center justify-center rounded-md border border-borde-campo bg-superficie text-marino-2 aria-disabled:text-borde-campo ${foco}`

function Flecha({
  texto,
  trazo,
  alPulsar,
  desactivada,
}: {
  texto: string
  trazo: string
  alPulsar: () => void
  desactivada: boolean
}) {
  return (
    // `aria-disabled` y no `disabled`: el foco no se pierde al llegar al extremo.
    <button
      type="button"
      aria-label={texto}
      aria-disabled={desactivada}
      onClick={() => {
        if (!desactivada) alPulsar()
      }}
      className={FLECHA}
    >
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
      >
        <path d={trazo} />
      </svg>
    </button>
  )
}

/** ‹ «Semanas 9 a 16» ›: mueve la ventana de `tamano` semanas. */
export function NavegadorSemanas({
  desde,
  tamano,
  alCambiar,
}: {
  desde: number
  tamano: number
  alCambiar: (desde: number) => void
}) {
  return (
    <div className="flex items-center gap-2">
      <Flecha
        texto="Semanas anteriores"
        trazo="M15 6l-6 6 6 6"
        desactivada={esExtremo(desde, tamano, -1)}
        alPulsar={() => alCambiar(moverVentana(desde, tamano, -1))}
      />
      <p
        aria-live="polite"
        className="min-w-36 text-center font-semibold text-15 tabular-nums"
      >
        Semanas {desde} a {desde + tamano - 1}
      </p>
      <Flecha
        texto="Semanas siguientes"
        trazo="M9 6l6 6-6 6"
        desactivada={esExtremo(desde, tamano, 1)}
        alPulsar={() => alCambiar(moverVentana(desde, tamano, 1))}
      />
    </div>
  )
}

export function LeyendaMarcas() {
  return (
    <ul
      aria-label="Leyenda"
      className="flex flex-wrap gap-x-4.5 gap-y-1.5 text-13 text-texto-2"
    >
      {(Object.keys(MARCAS) as Marca[]).map((m) => (
        <li key={m}>
          <b className={MARCAS[m].letra}>{m}</b> {MARCAS[m].leyenda}
        </li>
      ))}
      <li>· Sin registrar</li>
    </ul>
  )
}

const SEMANAS_ESCRITORIO = 8

/** Escritorio: «Asistencia por semana · curso», con enlace al material, navegación y leyenda. */
export function DetalleSemanas({
  seccion,
  semanaActual,
}: {
  seccion: Pick<
    components['schemas']['SeccionAsistencia'],
    'curso_codigo' | 'curso_nombre' | 'bloques'
  >
  semanaActual: number | null
}) {
  const [desde, setDesde] = useState(() =>
    ventanaInicial(semanaActual, SEMANAS_ESCRITORIO),
  )
  return (
    <section
      aria-labelledby="asistencia-semana"
      className="overflow-hidden rounded-lg border border-borde bg-superficie max-lg:hidden"
    >
      <div className="flex gap-1.5 border-borde border-b px-4">
        <h2
          id="asistencia-semana"
          className="flex h-13 items-center border-resalte border-b-3 px-4 font-semibold text-16 text-marino"
        >
          Asistencia por semana · {seccion.curso_codigo} {seccion.curso_nombre}
        </h2>
        <Link
          to="/material"
          search={{ curso: seccion.curso_codigo }}
          aria-label={`Sílabo y material de ${seccion.curso_nombre}`}
          className={`ml-auto flex h-13 items-center rounded-sm px-3.5 font-semibold text-15 text-accion hover:text-marino-2 ${foco}`}
        >
          Sílabo y material
        </Link>
      </div>
      <div className="flex flex-wrap items-center gap-x-7 gap-y-4 border-atenuado border-b px-5.5 py-4">
        <NavegadorSemanas
          desde={desde}
          tamano={SEMANAS_ESCRITORIO}
          alCambiar={setDesde}
        />
        <div className="ml-auto">
          <LeyendaMarcas />
        </div>
      </div>
      <div className="p-5.5">
        <RejillaSemanas
          bloques={seccion.bloques}
          desde={desde}
          tamano={SEMANAS_ESCRITORIO}
          semanaActual={semanaActual}
        />
      </div>
    </section>
  )
}
