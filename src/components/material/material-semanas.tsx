import { useId, useRef, useState } from 'react'
import { Aviso, Avisos } from '@/components/aviso'
import type { components } from '@/lib/api/schema'
import { foco as focoVisible } from '@/utils/estilos'
import type { Edicion } from './edicion'
import { cuantos, fechaPublicado } from './formato'
import { FormularioSilabo } from './formulario-silabo'
import { Icono } from './icono'
import { SemanaMaterial } from './semana-material'

type Seccion = components['schemas']['SeccionMaterial']

const UNIDAD = {
  completada: {
    texto: 'Completada',
    chip: 'bg-exito-suave text-exito',
    placa: 'bg-marino text-resalte',
  },
  en_curso: {
    texto: 'En curso',
    chip: 'bg-resalte text-marino',
    placa: 'bg-resalte text-marino',
  },
  proxima: {
    texto: 'Próxima',
    chip: 'bg-atenuado text-texto-2',
    placa: 'bg-atenuado text-texto-2',
  },
}

// 16 semanas en 4 unidades de 4.
const unidadDe = (semana: number) => Math.ceil(semana / 4)

const BOTON_SILABO = `flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-md border bg-superficie px-4 font-semibold text-15 max-lg:grow ${focoVisible}`

/**
 * El curso de una sección y su material en 16 semanas: cabecera
 * y unidades plegables. Sin `edicion` es de solo lectura.
 * El estado (unidades abiertas) es de la sección: móntalo con `key`.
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
  const [abiertas, setAbiertas] = useState(() => [unidadDe(semanaActual ?? 1)])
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
      </section>

      {seccion.unidades.map((u) => {
        const fin = u.numero * 4
        const semanas = seccion.semanas.filter(
          (s) => unidadDe(s.numero) === u.numero,
        )
        const abierta = abiertas.includes(u.numero)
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
                onClick={() =>
                  setAbiertas(
                    abierta
                      ? abiertas.filter((n) => n !== u.numero)
                      : [...abiertas, u.numero],
                  )
                }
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
                  {cuantos(semanas.reduce((n, s) => n + s.material.length, 0))}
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
                {semanas.map((semana) => (
                  <SemanaMaterial
                    key={semana.numero}
                    seccionId={seccion.id}
                    semana={semana}
                    estado={estadoSemana(semana.numero)}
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
