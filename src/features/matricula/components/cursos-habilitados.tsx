import { useId, useState } from 'react'
import { Aviso, Avisos } from '@/components/aviso'
import { ChipEstado, type TonoEstado } from '@/components/chip-estado'
import type { components } from '@/lib/api/schema'
import { cn } from '@/lib/utils'
import { useGuardarBorrador } from '../api/use-matricula'
import { textoCiclo, textoHorario } from '../utils/formato'

type Matricula = components['schemas']['Matricula']
type Curso = components['schemas']['CursoMatricula']
type Seccion = components['schemas']['SeccionDisponible']

const CONDICION = { obligatorio: 'Obligatorio', electivo: 'Electivo' }

const llena = (s: Seccion) => s.ocupados >= s.cupo

function situacion(c: Curso, elegido: boolean): [TonoEstado, string] {
  if (!c.habilitado) return ['bloqueado', 'Prerrequisito pendiente']
  if (!c.secciones.length) return ['pendiente', 'Sin secciones']
  return elegido ? ['elegido', 'Elegido'] : ['pendiente', 'Disponible']
}

function textoRequisitos(c: Curso) {
  if (!c.requisitos.length) return 'Sin requisitos'
  const lista = c.requisitos.map(
    (r) => `${r.codigo}, ${r.aprobado ? 'aprobado' : 'pendiente'}`,
  )
  return `Requiere ${lista.join(' · ')}`
}

/** Celular: solo nombra los prerrequisitos que faltan. */
function textoPendientes(c: Curso) {
  const faltan = c.requisitos.filter((r) => !r.aprobado).map((r) => r.codigo)
  return faltan.length ? ` · requiere ${faltan.join(', ')}` : ''
}

/**
 * Cursos del plan sin aprobar: marcar un curso o cambiar la sección de uno
 * marcado guarda el borrador con la lista completa de secciones.
 */
export function CursosHabilitados({ matricula }: { matricula: Matricula }) {
  const guardar = useGuardarBorrador()
  // Sección elegida en un curso sin marcar: se guarda al marcarlo.
  const [vistas, setVistas] = useState<Record<string, number>>({})
  const id = useId()
  const bloqueada = matricula.estado === 'completado' || guardar.isPending

  const seccionDe = (c: Curso) =>
    c.elegida ??
    vistas[c.codigo] ??
    c.secciones.find((s) => !llena(s))?.id ??
    null

  function guardarCon(codigo: string, seccion: number | null) {
    const secciones = matricula.cursos.flatMap((c) => {
      const s = c.codigo === codigo ? seccion : c.elegida
      return s === null ? [] : [s]
    })
    guardar.mutate({ body: { secciones } })
  }

  function alMarcar(c: Curso) {
    if (c.elegida === null) return guardarCon(c.codigo, seccionDe(c))
    setVistas({ ...vistas, [c.codigo]: c.elegida })
    guardarCon(c.codigo, null)
  }

  function alElegir(c: Curso, seccion: number) {
    if (c.elegida === null) setVistas({ ...vistas, [c.codigo]: seccion })
    else if (seccion !== c.elegida) guardarCon(c.codigo, seccion)
  }

  const filas = matricula.cursos.map((c) => {
    const elegido = c.elegida !== null
    const seccion = seccionDe(c)
    return {
      c,
      elegido,
      seccion,
      situacion: situacion(c, elegido),
      horario: textoHorario(
        c.secciones.find((s) => s.id === seccion)?.bloques ?? [],
      ),
      desactivada: bloqueada || !c.habilitado || seccion === null,
      secciones: (
        <BotonesSeccion
          curso={c}
          seccion={seccion}
          bloqueada={bloqueada}
          alElegir={(s) => alElegir(c, s)}
        />
      ),
    }
  })
  const nElegidos = filas.filter((f) => f.elegido).length

  return (
    <>
      <section
        aria-labelledby={`${id}-titulo`}
        className="overflow-hidden rounded-lg border border-borde bg-superficie max-lg:hidden"
      >
        <div className="flex min-h-13 items-center border-borde border-b px-5.5 py-2">
          <h2 id={`${id}-titulo`} className="font-semibold text-16 text-marino">
            Cursos habilitados{' '}
            <span className="font-medium text-texto-2">
              ({matricula.cursos.length})
            </span>
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-245 border-collapse text-15">
            <thead>
              <tr className="bg-accion-suave text-left text-marino">
                <th scope="col" className="w-11 py-3 pl-5.5">
                  <span className="sr-only">Elegir</span>
                </th>
                <th scope="col" className="px-3.5 py-3 font-semibold">
                  Curso
                </th>
                <th
                  scope="col"
                  className="px-3.5 py-3 text-right font-semibold"
                >
                  Créd.
                </th>
                <th scope="col" className="px-3.5 py-3 font-semibold">
                  Condición
                </th>
                <th scope="col" className="px-3.5 py-3 font-semibold">
                  Ciclo
                </th>
                <th scope="col" className="px-3.5 py-3 font-semibold">
                  Sección · cupos
                </th>
                <th scope="col" className="py-3 pr-5.5 pl-3.5 font-semibold">
                  Situación
                </th>
              </tr>
            </thead>
            <tbody>
              {filas.map((f) => (
                <tr
                  key={f.c.codigo}
                  className={cn(
                    'border-atenuado border-t align-top',
                    f.elegido ? 'bg-dorado-suave' : 'bg-superficie',
                    !f.c.habilitado && 'text-texto-2',
                  )}
                >
                  <td className="py-4 pl-5.5">
                    <input
                      id={`${id}-${f.c.codigo}`}
                      type="checkbox"
                      checked={f.elegido}
                      disabled={f.desactivada}
                      onChange={() => alMarcar(f.c)}
                      className="mt-px size-4.5 accent-accion"
                    />
                  </td>
                  <td className="px-3.5 py-4">
                    <label
                      htmlFor={`${id}-${f.c.codigo}`}
                      className="flex flex-col gap-0.5"
                    >
                      <span className="font-semibold">
                        <span
                          className={cn(
                            'tabular-nums',
                            f.c.habilitado && 'text-marino-2',
                          )}
                        >
                          {f.c.codigo}
                        </span>{' '}
                        · {f.c.nombre}
                      </span>
                      <span className="text-13 text-texto-2">
                        {textoRequisitos(f.c)}
                      </span>
                    </label>
                  </td>
                  <td className="px-3.5 py-4 text-right tabular-nums">
                    {f.c.creditos}
                  </td>
                  <td className="px-3.5 py-4">{CONDICION[f.c.condicion]}</td>
                  <td className="px-3.5 py-4">{textoCiclo(f.c.ciclo)}</td>
                  <td className="p-3.5">
                    {f.c.secciones.length ? (
                      <>
                        {f.secciones}
                        <p className="mt-2 text-13 text-texto-2 tabular-nums">
                          {f.horario}
                        </p>
                      </>
                    ) : (
                      <span className="text-13 text-texto-2">
                        Sin secciones para ti
                      </span>
                    )}
                  </td>
                  <td className="py-4 pr-5.5 pl-3.5">
                    <ChipEstado tono={f.situacion[0]}>
                      {f.situacion[1]}
                    </ChipEstado>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section
        aria-labelledby={`${id}-movil`}
        className="overflow-hidden rounded-lg border border-borde bg-superficie lg:hidden"
      >
        <div className="flex h-11 items-center justify-between gap-2 border-borde border-b px-4">
          <h2 id={`${id}-movil`} className="font-bold text-16 text-marino">
            Cursos habilitados
          </h2>
          <span className="text-14 text-texto-2">
            {nElegidos} elegidos de {matricula.cursos.length}
          </span>
        </div>
        <ul>
          {filas.map((f) => (
            <li
              key={f.c.codigo}
              className={cn(
                'flex flex-col gap-2 border-atenuado px-4 py-3 not-first:border-t',
                f.elegido ? 'bg-accion-suave' : 'bg-superficie',
              )}
            >
              <label
                className={cn('flex gap-2', !f.c.habilitado && 'text-texto-2')}
              >
                <span className="-mt-2.5 flex size-11 flex-none items-center justify-center">
                  <input
                    type="checkbox"
                    checked={f.elegido}
                    disabled={f.desactivada}
                    onChange={() => alMarcar(f.c)}
                    className="size-6 accent-marino"
                  />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="font-semibold text-15">{f.c.nombre}</span>
                  <span className="text-14 text-texto-2 tabular-nums">
                    {f.c.codigo} · Ciclo {String(f.c.ciclo).padStart(2, '0')} ·{' '}
                    {CONDICION[f.c.condicion]}
                  </span>
                  <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <span className="text-14 text-texto-2 tabular-nums">
                      {f.c.creditos} créditos{textoPendientes(f.c)}
                    </span>
                    <ChipEstado tono={f.situacion[0]}>
                      {f.situacion[1]}
                    </ChipEstado>
                  </span>
                </span>
              </label>
              {f.c.secciones.length > 0 && (
                <div className="ml-13 flex flex-col gap-2">
                  {f.secciones}
                  <p className="text-14 text-texto-2 tabular-nums">
                    {f.horario}
                  </p>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      <Avisos>
        {guardar.isError && (
          <Aviso
            tono="peligro"
            titulo="No se pudo guardar la matrícula"
            detalle={detalleDe(guardar.error)}
            alCerrar={guardar.reset}
          />
        )}
      </Avisos>
    </>
  )
}

// El back responde `{detail}`; un fallo de red no trae cuerpo.
function detalleDe(error: unknown) {
  if (error && typeof error === 'object' && 'detail' in error)
    return String(error.detail)
}

function BotonesSeccion({
  curso,
  seccion,
  bloqueada,
  alElegir,
}: {
  curso: Curso
  seccion: number | null
  bloqueada: boolean
  alElegir: (seccion: number) => void
}) {
  return (
    <fieldset
      aria-label={`Sección de ${curso.nombre}`}
      className="flex flex-wrap gap-2"
    >
      {curso.secciones.map((s) => {
        const pulsada = s.id === seccion
        const sinCupo = llena(s)
        return (
          <button
            key={s.id}
            type="button"
            aria-pressed={pulsada}
            disabled={bloqueada || (sinCupo && !pulsada)}
            onClick={() => alElegir(s.id)}
            className={cn(
              'flex min-h-11 items-center gap-2 rounded-md border px-3 font-bold text-14 tabular-nums focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2 lg:min-h-8.5 lg:px-3.5 lg:font-semibold lg:text-13',
              pulsada
                ? 'border-marino bg-marino text-fondo'
                : sinCupo
                  ? 'border-atenuado bg-atenuado text-texto-2'
                  : 'border-borde-campo bg-superficie text-marino',
            )}
          >
            {s.codigo}
            <span
              className={cn(
                'font-medium',
                pulsada ? 'text-sobre-marino-tenue' : 'text-texto-2',
              )}
            >
              {sinCupo ? 'Cupo lleno' : `${s.ocupados}/${s.cupo}`}
            </span>
          </button>
        )
      })}
    </fieldset>
  )
}
