import { type ReactNode, useState } from 'react'
import { cn } from '@/lib/utils'

/** Una sesión de clase; `dia` va de 1 (lunes) a 7 y las horas en `HH:MM`. */
export type Sesion = {
  id: string
  dia: number
  inicio: string
  fin: string
  tipo: 'T' | 'P' | 'L'
  curso: string
  nombre: string
  aula: string
}

// Las 8 franjas del seed (`app/seed/datos.py`), sin el receso de 13:00 a 13:50.
const FRANJAS = [
  ['08:00', '09:40'],
  ['09:40', '11:20'],
  ['11:20', '13:00'],
  ['13:50', '15:30'],
  ['15:30', '17:10'],
  ['17:10', '18:50'],
  ['18:50', '20:30'],
  ['20:30', '22:10'],
]

export const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const DIAS_LARGOS = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
]

// Tailwind solo genera las clases que lee completas: nada armado con texto.
const COLUMNAS: Record<number, string> = { 6: 'grid-cols-6', 7: 'grid-cols-7' }
const COL = [
  'col-start-1',
  'col-start-2',
  'col-start-3',
  'col-start-4',
  'col-start-5',
  'col-start-6',
  'col-start-7',
]
const FILA = [
  'row-start-1',
  'row-start-2',
  'row-start-3',
  'row-start-4',
  'row-start-5',
  'row-start-6',
  'row-start-7',
  'row-start-8',
]
const ALTO = [
  'row-span-1',
  'row-span-2',
  'row-span-3',
  'row-span-4',
  'row-span-5',
  'row-span-6',
  'row-span-7',
  'row-span-8',
]
// Clases que se cruzan, lado a lado: ancho y lugar según cuántas y cuál es.
const LADO: Record<number, string[]> = {
  1: ['w-full'],
  2: ['w-1/2 justify-self-start pr-0.75', 'w-1/2 justify-self-end pl-0.75'],
  3: [
    'w-1/3 justify-self-start pr-1',
    'w-1/3 justify-self-center px-0.5',
    'w-1/3 justify-self-end pl-1',
  ],
}

/** Nombre y clases de cada tipo de sesión; las features usan `largo`. */
export const TIPOS = {
  T: {
    largo: 'Teoría',
    bloque: 'bg-marino text-fondo',
    borde: 'border border-marino',
    tenue: 'text-sobre-marino-tenue',
    etiqueta: 'border border-marino bg-marino text-fondo',
    muestra: 'bg-marino',
  },
  P: {
    largo: 'Práctica',
    bloque: 'bg-accion-suave text-texto',
    borde: 'border border-borde-campo',
    tenue: 'text-texto-2',
    etiqueta: 'border border-borde-campo bg-accion-suave text-marino-2',
    muestra: 'border border-borde-campo bg-accion-suave',
  },
  L: {
    largo: 'Laboratorio',
    bloque: 'bg-superficie text-texto',
    borde: 'border-2 border-accion',
    tenue: 'text-texto-2',
    etiqueta: 'border-2 border-accion bg-superficie text-marino-2',
    muestra: 'border-2 border-accion bg-superficie',
  },
}

const foco =
  'focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2'
const insignia =
  'inline-flex h-5 flex-none items-center rounded-full px-2.5 font-bold text-13'

function Marcas({
  cruce,
  ahora,
  terminada,
  tenue,
}: {
  cruce: boolean
  ahora: boolean
  terminada: boolean
  tenue: string
}) {
  if (cruce)
    return (
      <span className={cn(insignia, 'bg-peligro-suave text-peligro')}>
        Cruce
      </span>
    )
  if (ahora)
    return <span className={cn(insignia, 'bg-resalte text-marino')}>Ahora</span>
  if (terminada)
    return (
      <span className={cn('flex-none font-semibold text-13', tenue)}>
        Terminada
      </span>
    )
  return null
}

const seCruzan = (a: Sesion, b: Sesion) =>
  a !== b && a.dia === b.dia && a.inicio < b.fin && b.inicio < a.fin

/** Una clase: un botón, o un bloque que solo se lee en la plantilla. */
function Celda({
  soloLectura,
  alPulsar,
  etiqueta,
  pulsada,
  className,
  children,
}: {
  soloLectura: boolean
  alPulsar: () => void
  etiqueta: string
  pulsada?: boolean
  className: string
  children: ReactNode
}) {
  if (soloLectura)
    return (
      <article aria-label={etiqueta} className={className}>
        {children}
      </article>
    )
  return (
    <button
      type="button"
      aria-pressed={pulsada}
      aria-label={etiqueta}
      onClick={alPulsar}
      className={className}
    >
      {children}
    </button>
  )
}

/**
 * Horario de una semana. Escritorio: grilla de días por franjas; celular:
 * selector de día y lista. Con `lunes` y `ahora` pone las fechas y marca hoy,
 * la clase en curso y las terminadas. Sin `lunes` ni `alElegir` es una
 * plantilla sin fechas: las clases no son botones.
 */
export function HorarioSemanal({
  sesiones,
  lunes,
  ahora,
  seleccionada,
  alElegir,
}: {
  sesiones: Sesion[]
  lunes?: Date
  ahora?: Date
  seleccionada?: string
  alElegir?: (id: string) => void
}) {
  const nDias = sesiones.some((s) => s.dia === 7) ? 7 : 6
  const fechas = lunes
    ? Array.from(
        { length: nDias },
        (_, i) =>
          new Date(lunes.getFullYear(), lunes.getMonth(), lunes.getDate() + i),
      )
    : []
  const hoy = ahora
    ? fechas.findIndex((f) => f.toDateString() === ahora.toDateString()) + 1
    : 0
  const hora = ahora?.toTimeString().slice(0, 5) ?? ''
  // Sin fechas no hay «hoy»: abre en el primer día con clases.
  const primero = sesiones.length ? Math.min(...sesiones.map((s) => s.dia)) : 1
  const soloLectura = !lunes && !alElegir
  const [dia, setDia] = useState(hoy || (lunes ? 1 : primero))

  const datos = sesiones.map((s) => {
    const otras = sesiones.filter((o) => seCruzan(s, o))
    const enCurso = s.dia === hoy && s.inicio <= hora && hora < s.fin
    const terminada = s.dia === hoy && s.fin <= hora
    const t = TIPOS[s.tipo]
    return {
      s,
      t,
      otras,
      enCurso,
      terminada,
      borde: otras.length
        ? 'border-2 border-peligro'
        : enCurso
          ? 'border-2 border-resalte'
          : t.borde,
      etiqueta: `${s.nombre}, ${t.largo}, ${DIAS_LARGOS[s.dia - 1]} de ${s.inicio} a ${s.fin}, ${s.aula}${
        enCurso ? ', en curso ahora' : terminada ? ', terminada' : ''
      }${otras.length ? `, cruce de horario con ${otras.map((o) => o.curso).join(' y ')}` : ''}`,
    }
  })

  const ocupadas = new Set<string>()
  const bloques = datos.flatMap((d) => {
    const fila = FRANJAS.findIndex((f) => f[0] === d.s.inicio)
    const largo = FRANJAS.findIndex((f) => f[1] === d.s.fin) - fila + 1
    // ponytail: una sesión fuera de las franjas no se dibuja en la grilla (sí en la lista).
    if (fila < 0 || largo < 1) return []
    for (let k = 0; k < largo; k++) ocupadas.add(`${d.s.dia}-${fila + k}`)
    // ponytail: el grupo son las que pisan a esta, no el racimo transitivo. Si A
    // pisa a B y a C pero B y C no se pisan, A sale en 1/3 y B y C en la mitad.
    // Armar racimos por día con columnas si llegan cruces de 3 clases.
    const grupo = sesiones.filter((o) => o === d.s || seCruzan(d.s, o))
    const lado =
      LADO[Math.min(grupo.length, 3)][Math.min(grupo.indexOf(d.s), 2)]
    const marcada = d.otras.length > 0 || d.enCurso || d.terminada
    // Una franja (96 px) con la insignia en otra línea: nombre y hora a una línea.
    return [
      { ...d, fila, largo, lado, marcada, apretada: marcada && largo === 1 },
    ]
  })

  const delDia = datos
    .filter((d) => d.s.dia === dia)
    .sort((a, b) => a.s.inicio.localeCompare(b.s.inicio))
  const fecha = fechas[dia - 1]
  const mes =
    fecha && new Intl.DateTimeFormat('es', { month: 'long' }).format(fecha)

  return (
    <>
      <div className="max-lg:hidden">
        <ul
          aria-label="Leyenda"
          className="flex flex-wrap justify-end gap-x-4.5 gap-y-2 px-5.5 pt-4 text-13 text-texto-2"
        >
          {Object.entries(TIPOS).map(([tipo, t]) => (
            <li key={tipo} className="flex items-center gap-2">
              <span className={cn('size-3 rounded-xs', t.muestra)} />({tipo}){' '}
              {t.largo}
            </li>
          ))}
        </ul>
        <div className="overflow-x-auto px-5.5 pt-4 pb-5.5">
          <div className="flex min-w-205 gap-1.5">
            <div className="w-22 flex-none">
              <div className="h-11" />
              <div className="mt-1.5 grid h-202.5 grid-rows-8 gap-1.5">
                {FRANJAS.map(([a, b]) => (
                  <p
                    key={a}
                    className="flex flex-col pt-2 text-13 text-texto-2 tabular-nums"
                  >
                    <span className="font-semibold text-texto">{a}</span>
                    {b}
                  </p>
                ))}
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <div className={cn('grid h-11 gap-1.5', COLUMNAS[nDias])}>
                {DIAS.slice(0, nDias).map((nombre, i) => (
                  <p
                    key={nombre}
                    className={cn(
                      'flex flex-col items-center justify-center border-b-3',
                      i + 1 === hoy
                        ? 'border-resalte font-bold text-marino'
                        : 'border-transparent font-semibold',
                    )}
                  >
                    <span className="text-15">{nombre}</span>
                    {fechas[i] && (
                      <span className="font-normal text-13 text-texto-2 tabular-nums">
                        {new Intl.DateTimeFormat('es', {
                          day: 'numeric',
                          month: 'short',
                        }).format(fechas[i])}
                      </span>
                    )}
                  </p>
                ))}
              </div>
              <div
                className={cn(
                  'mt-1.5 grid h-202.5 grid-rows-8 gap-1.5',
                  COLUMNAS[nDias],
                )}
              >
                {DIAS.slice(0, nDias).flatMap((nombre, d) =>
                  FRANJAS.map(([inicio], f) =>
                    ocupadas.has(`${d + 1}-${f}`) ? null : (
                      <div
                        key={`${nombre}-${inicio}`}
                        aria-hidden="true"
                        className={cn(
                          'rounded-md border border-borde border-dashed',
                          COL[d],
                          FILA[f],
                        )}
                      />
                    ),
                  ),
                )}
                {bloques.map((b) => (
                  <div
                    key={b.s.id}
                    className={cn(
                      COL[b.s.dia - 1],
                      FILA[b.fila],
                      ALTO[b.largo - 1],
                      b.lado,
                    )}
                  >
                    <Celda
                      soloLectura={soloLectura}
                      alPulsar={() => alElegir?.(b.s.id)}
                      pulsada={b.s.id === seleccionada}
                      etiqueta={b.etiqueta}
                      className={cn(
                        'flex size-full min-w-0 flex-col items-start gap-0.5 overflow-hidden rounded-md px-3 py-2 text-left',
                        b.t.bloque,
                        b.borde,
                        // Sin los 4 px de cada lado, el código se recorta a 1280.
                        b.marcada && 'px-2',
                        b.apretada && 'py-1',
                        b.s.id === seleccionada &&
                          'ring-2 ring-accion ring-offset-2 ring-offset-superficie',
                        foco,
                      )}
                    >
                      {/* La insignia baja de línea si no cabe junto al código. */}
                      <span
                        className={`flex w-full items-center gap-x-1.5 ${b.marcada ? 'flex-none flex-wrap leading-5' : 'h-5'}`}
                      >
                        <span
                          className={cn(
                            'mr-auto min-w-0 truncate font-semibold text-13 tabular-nums',
                            b.t.tenue,
                          )}
                        >
                          ({b.s.tipo}) {b.s.curso}
                        </span>
                        <Marcas
                          cruce={b.otras.length > 0}
                          ahora={b.enCurso}
                          terminada={b.terminada}
                          tenue={b.t.tenue}
                        />
                      </span>
                      <span
                        className={`font-semibold text-15 leading-tight ${b.apretada ? 'line-clamp-1' : 'line-clamp-2'}`}
                      >
                        {b.s.nombre}
                      </span>
                      <span
                        className={cn(
                          'text-13 leading-4.5 tabular-nums',
                          b.t.tenue,
                          b.apretada && 'w-full truncate',
                        )}
                      >
                        {b.s.inicio}–{b.s.fin} · {b.s.aula}
                      </span>
                    </Celda>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:hidden">
        <fieldset
          aria-label="Elegir día"
          className={cn(
            'grid gap-2 border-borde border-b bg-superficie px-4 py-2',
            COLUMNAS[nDias],
          )}
        >
          {DIAS.slice(0, nDias).map((nombre, i) => {
            const n = i + 1
            const elegido = n === dia
            const libre = !sesiones.some((s) => s.dia === n)
            return (
              <button
                key={nombre}
                type="button"
                aria-pressed={elegido}
                aria-label={`${DIAS_LARGOS[i]}${fechas[i] ? ` ${fechas[i].getDate()}` : ''}${n === hoy ? ', hoy' : ''}${libre ? ', sin clases' : ''}`}
                onClick={() => setDia(n)}
                className={cn(
                  'flex h-14 flex-col items-center justify-center gap-1 rounded-md border text-15 leading-5',
                  elegido
                    ? 'border-marino bg-marino text-fondo'
                    : 'border-borde-campo bg-superficie text-texto',
                  foco,
                )}
              >
                <span className="font-semibold">{nombre}</span>
                {fechas[i] && (
                  <span className="font-bold tabular-nums">
                    {fechas[i].getDate()}
                  </span>
                )}
                <span
                  aria-hidden="true"
                  className={cn(
                    'h-0.75 w-3.5 rounded-xs',
                    n === hoy ? 'bg-resalte' : 'bg-transparent',
                  )}
                />
              </button>
            )
          })}
        </fieldset>
        <div className="flex flex-col gap-4 px-4 pt-4 pb-6">
          <div className="flex flex-col gap-1">
            <h2 className="font-bold text-18 text-marino">
              {DIAS_LARGOS[dia - 1]}
              {fecha && ` ${fecha.getDate()} de ${mes}`}
              {dia === hoy && ' · hoy'}
            </h2>
            <p className="text-15 text-texto-2">
              {delDia.length
                ? `${delDia.length} ${delDia.length > 1 ? 'clases' : 'clase'}, de ${delDia[0].s.inicio} a ${delDia[delDia.length - 1].s.fin}`
                : 'Día libre'}
            </p>
          </div>
          {delDia.map((d) => (
            <Celda
              key={d.s.id}
              soloLectura={soloLectura}
              alPulsar={() => alElegir?.(d.s.id)}
              etiqueta={d.etiqueta}
              className={cn(
                'flex min-h-21 w-full items-center gap-3 rounded-lg bg-superficie p-3 text-left text-15',
                d.otras.length || d.enCurso ? d.borde : 'border border-borde',
                foco,
              )}
            >
              <span className="flex w-13.5 flex-none flex-col self-start text-texto-2 tabular-nums">
                <span className="font-bold text-texto">{d.s.inicio}</span>
                {d.s.fin}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      'inline-flex h-5 items-center rounded-sm px-2 font-bold text-13',
                      d.t.etiqueta,
                    )}
                  >
                    ({d.s.tipo}) {d.t.largo}
                  </span>
                  <span className="font-semibold text-marino-2 tabular-nums">
                    {d.s.curso}
                  </span>
                  <Marcas
                    cruce={d.otras.length > 0}
                    ahora={d.enCurso}
                    terminada={d.terminada}
                    tenue="text-texto-2"
                  />
                </span>
                <span className="font-semibold leading-snug">{d.s.nombre}</span>
                <span className="text-texto-2">{d.s.aula}</span>
              </span>
              {!soloLectura && (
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
                  className="flex-none text-marino-2"
                >
                  <path d="M9 6l6 6-6 6" />
                </svg>
              )}
            </Celda>
          ))}
          {delDia.length === 0 && (
            <p className="rounded-lg border border-borde-campo border-dashed bg-superficie p-4 font-semibold text-15">
              Sin clases este día
            </p>
          )}
        </div>
      </div>
    </>
  )
}
