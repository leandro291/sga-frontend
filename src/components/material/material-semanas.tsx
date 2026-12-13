import { useId, useRef, useState } from 'react'
import { Aviso, Avisos } from '@/components/aviso'
import type { components } from '@/lib/api/schema'
import { foco as focoVisible } from '@/utils/estilos'
import { BOTON } from './clases'
import type { Edicion } from './edicion'
import {
  cuantos,
  fechaCorta,
  fechaPublicado,
  normalizar,
  rango,
} from './formato'
import { FormularioSilabo } from './formulario-silabo'
import { Icono } from './icono'
import { SemanaMaterial } from './semana-material'

type Seccion = components['schemas']['SeccionMaterial']
type Tipo = components['schemas']['MaterialSemana']['tipo']

const FILTROS: { tipo: Tipo | null; texto: string }[] = [
  { tipo: null, texto: 'Todo' },
  { tipo: 'archivo', texto: 'Archivos' },
  { tipo: 'enlace', texto: 'Enlaces' },
  { tipo: 'grabacion', texto: 'Grabaciones' },
]

const UNIDAD = {
  completada: {
    texto: 'Completada',
    chip: 'bg-exito-suave text-exito',
    placa: 'bg-marino text-resalte',
    linea: 'border-marino',
  },
  en_curso: {
    texto: 'En curso',
    chip: 'bg-resalte text-marino',
    placa: 'bg-resalte text-marino',
    linea: 'border-resalte',
  },
  proxima: {
    texto: 'Próxima',
    chip: 'bg-atenuado text-texto-2',
    placa: 'bg-atenuado text-texto-2',
    linea: 'border-borde-campo',
  },
}

// 16 semanas en 4 unidades de 4.
const unidadDe = (semana: number) => Math.ceil(semana / 4)

const BOTON_SILABO = `flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-md border bg-superficie px-4 font-semibold text-15 max-lg:grow ${focoVisible}`

/**
 * El curso de una sección y su material en 16 semanas: cabecera, tira de
 * semanas, filtros y unidades plegables. Sin `edicion` es de solo lectura.
 * El estado (filtros, unidades abiertas) es de la sección: móntalo con `key`.
 */
export function MaterialSemanas({
  seccion,
  semanaActual,
  docente,
  edicion,
}: {
  seccion: Seccion
  semanaActual: number | null
  docente: string
  edicion?: Edicion
}) {
  const id = useId()
  const [tipo, setTipo] = useState<Tipo | null>(null)
  const [busqueda, setBusqueda] = useState('')
  const [abiertas, setAbiertas] = useState(() => [unidadDe(semanaActual ?? 1)])
  const [foco, setFoco] = useState<{ semana: number }>()
  const [formulario, setFormulario] = useState<number>()
  const [subiendoSilabo, setSubiendoSilabo] = useState(false)
  const [avisoSilabo, setAvisoSilabo] = useState('')
  const [fallo, setFallo] = useState<{ titulo: string; detalle: string }>()
  const botonSilabo = useRef<HTMLButtonElement>(null)
  const alFallar = (titulo: string, detalle: string) =>
    setFallo({ titulo, detalle })

  // El back manda `null` cuando el periodo en curso ya pasó la semana 16.
  const hasta = semanaActual ?? 16
  const estadoSemana = (n: number) =>
    n === semanaActual ? 'actual' : n <= hasta ? 'pasada' : 'proxima'
  const estadoUnidad = (n: number) =>
    semanaActual && unidadDe(semanaActual) === n
      ? 'en_curso'
      : n * 4 <= hasta
        ? 'completada'
        : 'proxima'

  const todos = seccion.semanas.flatMap((s) => s.material)
  const q = normalizar(busqueda)
  const filtrando = tipo !== null || q !== ''
  const coincide = (m: (typeof todos)[number]) =>
    (!tipo || m.tipo === tipo) && normalizar(m.titulo).includes(q)
  const resultados = todos.filter(coincide).length
  const { silabo } = seccion

  const campos = [
    ['Sección', seccion.seccion],
    ['Docente', docente],
    ['Semana', semanaActual ? `${semanaActual} de 16` : 'Semestre terminado'],
    ['Material publicado', todos.length],
    ['Grabaciones', todos.filter((m) => m.tipo === 'grabacion').length],
    [
      'Semanas con material',
      `${seccion.semanas.filter((s) => s.numero <= hasta && s.material.length).length} de ${hasta}`,
    ],
    [
      'Sílabo',
      silabo
        ? `${silabo.formato.toUpperCase()} · ${fechaPublicado(silabo.publicado_en)}`
        : 'Sin subir',
    ],
  ]

  const cerrarSilabo = () => {
    setSubiendoSilabo(false)
    botonSilabo.current?.focus()
  }

  const quitarFiltros = () => {
    setTipo(null)
    setBusqueda('')
  }

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <section
        aria-labelledby={`${id}-curso`}
        className="overflow-hidden rounded-lg border border-borde bg-superficie"
      >
        <div className="flex min-h-14.5 flex-wrap items-center justify-between gap-3 border-borde border-b px-4 py-3 lg:gap-x-5.5 lg:py-2 lg:pr-2.5 lg:pl-6">
          <h2
            id={`${id}-curso`}
            className="font-bold text-16 text-marino lg:text-20"
          >
            <span className="tabular-nums">{seccion.curso_codigo}</span> ·{' '}
            {seccion.curso_nombre}
          </h2>
          <div className="flex flex-wrap items-center gap-2 max-lg:basis-full lg:gap-x-4">
            {edicion && (
              <span
                role="status"
                className="font-semibold text-15 text-exito empty:sr-only max-lg:basis-full"
              >
                {avisoSilabo}
              </span>
            )}
            {silabo ? (
              <a
                href={silabo.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`${BOTON_SILABO} border-borde-campo text-marino`}
              >
                <Icono d="M12 4v11M7 10l5 5 5-5M5 20h14" />
                {edicion ? 'Ver sílabo' : 'Descargar sílabo'}
              </a>
            ) : (
              <span className="text-15 text-texto-2">
                {edicion ? 'Aún sin sílabo' : 'Sin sílabo publicado'}
              </span>
            )}
            {edicion && (
              <button
                ref={botonSilabo}
                type="button"
                aria-expanded={subiendoSilabo}
                onClick={() => {
                  setSubiendoSilabo(!subiendoSilabo)
                  setAvisoSilabo('')
                }}
                className={`${BOTON_SILABO} border-accion text-marino-2`}
              >
                <Icono d="M12 16V5M7 10l5-5 5 5M5 20h14" />
                {silabo ? 'Reemplazar sílabo' : 'Subir sílabo'}
              </button>
            )}
          </div>
        </div>

        {edicion && subiendoSilabo && (
          <div className="mx-4 mt-4 lg:mx-6">
            <FormularioSilabo
              seccionId={seccion.id}
              edicion={edicion}
              alPublicar={(nombre) => {
                // `silabo` es el de antes de subir: este cierre es de ese render.
                setAvisoSilabo(
                  `${silabo ? 'Sílabo reemplazado' : 'Sílabo publicado'}: ${nombre}`,
                )
                cerrarSilabo()
              }}
              alCancelar={cerrarSilabo}
              alFallar={alFallar}
            />
          </div>
        )}

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 p-4 lg:grid-cols-[repeat(auto-fit,minmax(9.375rem,1fr))] lg:gap-x-8 lg:gap-y-4 lg:px-6">
          {campos.map(([nombre, valor]) => (
            <div key={nombre} className="flex min-w-0 flex-col gap-1">
              <dt className="text-14 text-texto-2">{nombre}</dt>
              <dd className="font-medium text-15 tabular-nums">{valor}</dd>
            </div>
          ))}
        </dl>

        <div className="border-borde border-t bg-fondo p-4 lg:overflow-x-auto lg:px-3 lg:pt-2 lg:pb-3">
          <div className="lg:min-w-160">
            <div
              aria-hidden="true"
              className="grid grid-cols-4 gap-x-0.5 max-lg:hidden"
            >
              {seccion.unidades.map((u) => (
                <span
                  key={u.numero}
                  className={`truncate border-b-2 px-2 pt-2.5 pb-2 font-semibold text-14 text-marino ${UNIDAD[estadoUnidad(u.numero)].linea}`}
                >
                  <span className="text-texto-2 tabular-nums">U{u.numero}</span>{' '}
                  {u.nombre}
                </span>
              ))}
            </div>
            {/* biome-ignore lint/a11y/useSemanticElements: grupo de botones, no un formulario */}
            <div
              role="group"
              aria-label="Ir a una semana"
              className="grid grid-cols-4 gap-2 lg:grid-cols-16 lg:gap-x-0.5"
            >
              {seccion.semanas.map((s) => {
                const estado = estadoSemana(s.numero)
                const elegida = foco?.semana === s.numero
                return (
                  <button
                    key={s.numero}
                    type="button"
                    aria-current={estado === 'actual' ? 'date' : undefined}
                    aria-label={`Semana ${s.numero}, ${rango(s.desde, s.hasta)}${estado === 'actual' ? ', semana actual' : ''}, ${cuantos(s.material.length)}`}
                    onClick={() => {
                      const unidad = unidadDe(s.numero)
                      if (!abiertas.includes(unidad))
                        setAbiertas([...abiertas, unidad])
                      quitarFiltros()
                      setFoco({ semana: s.numero })
                    }}
                    className={`flex h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-md border-t-3 tabular-nums lg:rounded-t-none ${focoVisible} ${
                      estado === 'actual'
                        ? 'border-t-resalte bg-superficie font-bold text-marino'
                        : elegida
                          ? 'border-t-accion bg-superficie font-bold text-marino'
                          : `border-t-transparent font-semibold ${estado === 'proxima' ? 'text-texto-2' : 'text-marino'}`
                    }`}
                  >
                    <span className="text-15">S{s.numero}</span>
                    <span className="font-normal text-14 text-texto-2">
                      {fechaCorta(s.desde)}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3 lg:gap-x-6 lg:gap-y-4">
        {/* biome-ignore lint/a11y/useSemanticElements: grupo de botones, no un formulario */}
        <div
          role="group"
          aria-label="Tipo de material"
          className="flex flex-wrap gap-2"
        >
          {FILTROS.map((f) => (
            <button
              key={f.texto}
              type="button"
              aria-pressed={tipo === f.tipo}
              onClick={() => {
                setTipo(f.tipo)
                setFoco(undefined)
              }}
              className={`flex h-11 items-center gap-2 rounded-full border px-4 font-semibold text-15 ${focoVisible} ${tipo === f.tipo ? 'border-marino bg-marino text-fondo' : 'border-borde-campo bg-superficie text-texto'}`}
            >
              {f.texto}
              <span className="font-medium tabular-nums">
                {f.tipo
                  ? todos.filter((m) => m.tipo === f.tipo).length
                  : todos.length}
              </span>
            </button>
          ))}
        </div>
        <label className="flex h-12 grow basis-50 items-center gap-3 rounded-md border border-borde-campo bg-superficie px-4 text-texto-2 focus-within:outline-2 focus-within:outline-accion focus-within:outline-offset-2 lg:max-w-80">
          <Icono
            d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"
            size={16}
          />
          <input
            type="search"
            aria-label="Buscar material"
            placeholder="Buscar material"
            maxLength={60}
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value)
              setFoco(undefined)
            }}
            className="min-w-0 flex-1 bg-transparent text-15 text-texto outline-none"
          />
        </label>
        {filtrando && (
          <>
            <span role="status" className="text-15 text-texto-2 tabular-nums">
              {resultados === 1 ? '1 resultado' : `${resultados} resultados`}
            </span>
            <button
              type="button"
              onClick={quitarFiltros}
              className={`h-11 ${BOTON}`}
            >
              Quitar filtros
            </button>
          </>
        )}
      </div>

      {filtrando && resultados === 0 && (
        <p className="rounded-lg border border-borde-campo border-dashed bg-superficie p-6 text-15 text-texto-2">
          Ningún material coincide con la búsqueda.
        </p>
      )}

      {seccion.unidades.map((u) => {
        const fin = u.numero * 4
        const semanas = seccion.semanas
          .filter((s) => unidadDe(s.numero) === u.numero)
          .map((s) => ({
            semana: s,
            visibles: filtrando ? s.material.filter(coincide) : s.material,
          }))
          .filter((s) => !filtrando || s.visibles.length > 0)
        if (semanas.length === 0) return null
        const abierta = filtrando || abiertas.includes(u.numero)
        const estado = UNIDAD[estadoUnidad(u.numero)]
        const titulo = `${id}-unidad-${u.numero}`
        const panel = `${id}-panel-${u.numero}`
        return (
          <section
            key={u.numero}
            aria-labelledby={titulo}
            className="overflow-hidden rounded-lg border border-borde bg-superficie"
          >
            <h3 id={titulo}>
              <button
                type="button"
                aria-expanded={abierta}
                aria-controls={abierta ? panel : undefined}
                onClick={() => {
                  setFoco(undefined)
                  setAbiertas(
                    abiertas.includes(u.numero)
                      ? abiertas.filter((n) => n !== u.numero)
                      : [...abiertas, u.numero],
                  )
                }}
                className={`flex min-h-17 w-full flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-accion focus-visible:-outline-offset-2 lg:gap-x-4 lg:px-6 lg:py-4 ${abierta ? 'border-borde border-b' : ''}`}
              >
                <span className="sr-only">Unidad {u.numero}: </span>
                <span
                  aria-hidden="true"
                  className={`flex h-13 w-11 flex-none items-center justify-center rounded-lg font-extrabold text-18 ${estado.placa}`}
                >
                  U{u.numero}
                </span>
                <span className="min-w-0 grow basis-30 font-bold text-16 text-marino lg:basis-50 lg:text-18">
                  {u.nombre}
                </span>
                <span
                  className={`inline-flex h-6 items-center rounded-sm px-2 font-bold text-13 ${estado.chip}`}
                >
                  {estado.texto}
                </span>
                <span className="text-14 text-texto-2 tabular-nums">
                  Semanas {fin - 3} a {fin} ·{' '}
                  {cuantos(semanas.reduce((n, s) => n + s.visibles.length, 0))}
                </span>
                <span
                  aria-hidden="true"
                  className={`ml-auto flex size-9 flex-none items-center justify-center rounded-md bg-accion-suave text-marino-2 ${abierta ? 'rotate-90' : ''}`}
                >
                  <Icono d="M9 6l6 6-6 6" size={18} />
                </span>
              </button>
            </h3>
            {abierta && (
              <ol id={panel}>
                {semanas.map(({ semana, visibles }) => (
                  <SemanaMaterial
                    key={semana.numero}
                    seccionId={seccion.id}
                    semana={semana}
                    visibles={visibles}
                    estado={estadoSemana(semana.numero)}
                    foco={foco?.semana === semana.numero ? foco : undefined}
                    edicion={edicion}
                    formularioAbierto={formulario === semana.numero}
                    alAbrirFormulario={(abrir) =>
                      setFormulario(abrir ? semana.numero : undefined)
                    }
                    alFallar={alFallar}
                  />
                ))}
              </ol>
            )}
          </section>
        )
      })}

      {edicion && (
        <Avisos>
          {fallo && (
            <Aviso
              tono="peligro"
              titulo={fallo.titulo}
              detalle={fallo.detalle}
              alCerrar={() => setFallo(undefined)}
            />
          )}
        </Avisos>
      )}
    </div>
  )
}
