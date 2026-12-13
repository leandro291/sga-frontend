import { useId, useState } from 'react'
import { ChipEstado } from '@/components/chip-estado'
import { TIPOS } from '@/components/horario-semanal'
import type { components } from '@/lib/api/schema'
import { cn } from '@/lib/utils'
import type { useGuardarBorrador } from '../api/use-matricula'
import { textoBloque, textoCiclo } from '../utils/formato'

type Matricula = components['schemas']['Matricula']
type Curso = components['schemas']['CursoMatricula']
type Eleccion = components['schemas']['Eleccion']
type Bloque = components['schemas']['Bloque']

const CONDICION = { obligatorio: 'Obligatorio', electivo: 'Electivo' }
// Curso elegido: fondo de acción y una franja marina a la izquierda (lo dorado
// es solo para «Ahora»); la sombra interior no mueve el contenido.
const FRANJA = 'shadow-[inset_4px_0_0_var(--color-marino)]'

const igual = (a: Eleccion, b: Eleccion) =>
  a.seccion === b.seccion && a.grupo === b.grupo

/** El primer par sección y grupo con cupo libre en los dos. */
function primerLibre(c: Curso): Eleccion | null {
  for (const s of c.secciones) {
    if (!s.libres) continue
    if (!s.grupos.length) return { seccion: s.id, grupo: null }
    const g = s.grupos.find((g) => g.libres > 0)
    if (g) return { seccion: s.id, grupo: g.id }
  }
  return null
}

/** Marcado: la sección elegida; sin marcar, la suma de sus secciones. */
function cuposDe(c: Curso) {
  const secciones = c.elegida
    ? c.secciones.filter((s) => s.id === c.elegida?.seccion)
    : c.secciones
  return secciones.reduce(
    (t, s) => ({ libres: t.libres + s.libres, cupo: t.cupo + s.cupo }),
    { libres: 0, cupo: 0 },
  )
}

function textoRequisitos(c: Curso) {
  if (!c.requisitos.length) return 'Sin requisitos'
  const lista = c.requisitos.map(
    (r) => `${r.codigo}, ${r.aprobado ? 'aprobado' : 'pendiente'}`,
  )
  return `Requiere ${lista.join(' · ')}`
}

/**
 * Cursos que el estudiante puede matricular: marcar un curso o cambiar la
 * sección o el grupo de uno marcado guarda el borrador con la lista completa.
 * `guardar` viene de la página: el aviso de estado y «Matricular» leen el mismo.
 */
export function CursosHabilitados({
  matricula,
  guardar,
}: {
  matricula: Matricula
  guardar: ReturnType<typeof useGuardarBorrador>
}) {
  // Sección y grupo de un curso sin marcar: se guardan al marcarlo.
  const [vistas, setVistas] = useState<Record<string, Eleccion>>({})
  const id = useId()
  const completada = matricula.estado === 'completado'
  const guardando = guardar.isPending

  const parDe = (c: Curso) => c.elegida ?? vistas[c.codigo] ?? primerLibre(c)

  function guardarCon(codigo: string, par: Eleccion | null) {
    const secciones = matricula.cursos.flatMap((c) => {
      const e = c.codigo === codigo ? par : c.elegida
      return e ? [e] : []
    })
    guardar.mutate({ body: { secciones } })
  }

  // Un curso sin marcar que haría pasar el total del máximo no se puede marcar;
  // desmarcar siempre se puede. El total y el máximo vienen del back.
  const pasaria = (c: Curso) =>
    !completada &&
    c.elegida === null &&
    matricula.validacion.creditos + c.creditos > matricula.max_creditos
  const motivo = `Pasarías de ${matricula.max_creditos} créditos`

  function alMarcar(c: Curso) {
    if (guardando || pasaria(c)) return
    if (c.elegida === null) return guardarCon(c.codigo, parDe(c))
    setVistas({ ...vistas, [c.codigo]: c.elegida })
    guardarCon(c.codigo, null)
  }

  function alElegir(c: Curso, par: Eleccion) {
    if (c.elegida === null) setVistas({ ...vistas, [c.codigo]: par })
    else if (!igual(par, c.elegida)) guardarCon(c.codigo, par)
  }

  const filas = matricula.cursos.map((c) => {
    const elegido = c.elegida !== null
    const par = parDe(c)
    const seccion = c.secciones.find((s) => s.id === par?.seccion)
    const grupo = seccion?.grupos.find((g) => g.id === par?.grupo)
    const cruce =
      elegido &&
      matricula.validacion.cruces.some((x) => x.cursos.includes(c.codigo))
    return {
      c,
      elegido,
      cruce,
      pasaria: pasaria(c),
      cupos: <CuposLibres {...cuposDe(c)} />,
      desactivada: completada || par === null || pasaria(c),
      secciones: (
        <ElegirHorario
          curso={c}
          par={par}
          resumen={
            seccion
              ? [seccion.codigo, grupo?.codigo].filter(Boolean).join(' · ')
              : 'Cupo lleno'
          }
          bloques={[...(seccion?.bloques ?? []), ...(grupo?.bloques ?? [])]}
          completada={completada}
          elegido={elegido}
          bloqueada={guardando}
          alElegir={(p) => alElegir(c, p)}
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
                  Sección y grupo
                </th>
                <th scope="col" className="py-3 pr-5.5 pl-3.5 font-semibold">
                  Cupos libres
                </th>
              </tr>
            </thead>
            <tbody>
              {filas.map((f) => (
                <tr
                  key={f.c.codigo}
                  className={cn(
                    'border-atenuado border-t align-top',
                    f.cruce
                      ? 'bg-aviso-suave'
                      : f.elegido
                        ? 'bg-accion-suave'
                        : 'bg-superficie',
                  )}
                >
                  <td className={cn('py-4 pl-5.5', f.elegido && FRANJA)}>
                    <input
                      id={`${id}-${f.c.codigo}`}
                      type="checkbox"
                      checked={f.elegido}
                      disabled={f.desactivada}
                      aria-describedby={
                        f.pasaria ? `${id}-${f.c.codigo}-motivo` : undefined
                      }
                      aria-disabled={guardando || undefined}
                      onChange={() => alMarcar(f.c)}
                      className="mt-px size-4.5 accent-accion"
                    />
                  </td>
                  <td className="px-3.5 py-4">
                    <label
                      htmlFor={`${id}-${f.c.codigo}`}
                      className={cn(
                        'flex flex-col gap-0.5',
                        !f.desactivada && !guardando && 'cursor-pointer',
                      )}
                    >
                      <span className="font-semibold">
                        <span className="text-marino-2 tabular-nums">
                          {f.c.codigo}
                        </span>{' '}
                        · {f.c.nombre}
                      </span>
                      <span className="text-13 text-texto-2">
                        {textoRequisitos(f.c)}
                      </span>
                      {f.cruce && <ChipCruce />}
                    </label>
                    {f.pasaria && (
                      <p
                        id={`${id}-${f.c.codigo}-motivo`}
                        className="mt-1 font-semibold text-13 text-aviso"
                      >
                        {motivo}
                      </p>
                    )}
                  </td>
                  <td className="px-3.5 py-4 text-right tabular-nums">
                    {f.c.creditos}
                  </td>
                  <td className="px-3.5 py-4">{CONDICION[f.c.condicion]}</td>
                  <td className="px-3.5 py-4">{textoCiclo(f.c.ciclo)}</td>
                  <td className="p-3.5">{f.secciones}</td>
                  <td className="py-4 pr-5.5 pl-3.5">{f.cupos}</td>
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
                f.elegido
                  ? cn(f.cruce ? 'bg-aviso-suave' : 'bg-accion-suave', FRANJA)
                  : 'bg-superficie',
              )}
            >
              <label className="flex gap-2">
                <span className="-mt-2.5 flex size-11 flex-none items-center justify-center">
                  <input
                    type="checkbox"
                    checked={f.elegido}
                    disabled={f.desactivada}
                    aria-disabled={guardando || undefined}
                    aria-describedby={
                      f.pasaria ? `${id}-m-${f.c.codigo}-motivo` : undefined
                    }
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
                  {f.cruce && <ChipCruce />}
                  <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <span className="text-14 text-texto-2 tabular-nums">
                      {f.c.creditos} créditos
                    </span>
                    {f.cupos}
                  </span>
                </span>
              </label>
              {f.pasaria && (
                <p
                  id={`${id}-m-${f.c.codigo}-motivo`}
                  className="ml-13 font-semibold text-13 text-aviso"
                >
                  {motivo}
                </p>
              )}
              {f.secciones}
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

function ChipCruce() {
  return (
    <span className="self-start">
      <ChipEstado tono="aviso">Cruce de horario</ChipEstado>
    </span>
  )
}

/**
 * Submenú nativo: una tarjeta por sección (su teoría arriba) y, debajo, sus
 * grupos de laboratorio o práctica como opciones. Cada opción envuelve un radio
 * nativo, oculto a la vista, con el mismo `name` para que Tab entre al marcado y
 * las flechas recorran el resto. Mientras guarda, los radios llevan
 * `aria-disabled` y no cambian, así el foco se queda; con la matrícula
 * completada van `disabled` y el botón dice «Ver».
 */
function ElegirHorario({
  curso,
  par,
  resumen,
  bloques,
  completada,
  elegido: cursoElegido,
  bloqueada,
  alElegir,
}: {
  curso: Curso
  par: Eleccion | null
  resumen: string
  bloques: Bloque[]
  completada: boolean
  elegido: boolean
  bloqueada: boolean
  alElegir: (par: Eleccion) => void
}) {
  const nombre = useId()
  const titulo = `Sección y grupo de ${curso.nombre}`
  return (
    <details className="group motion-safe:open:details-content:fade-in motion-safe:open:details-content:slide-in-from-top-2 motion-safe:open:details-content:animate-in">
      <summary
        className={cn(
          'flex min-h-11 w-full cursor-pointer list-none items-center gap-3 rounded-lg border bg-superficie py-2 pr-3 pl-2 lg:w-fit hover:border-accion focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2 group-open:border-accion group-open:bg-accion-suave/60 motion-safe:transition-colors [&::-webkit-details-marker]:hidden',
          // Sobre la fila elegida (accion-suave) el borde de campo da 2,82:1; el marino pasa 3:1.
          cursoElegido ? 'border-marino-2' : 'border-borde-campo',
        )}
      >
        <span
          aria-hidden="true"
          className="flex size-8 flex-none items-center justify-center rounded-md bg-accion-suave text-marino-2 group-open:bg-superficie"
        >
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="4" y="5" width="16" height="15" rx="2" />
            <path d="M4 10h16M9 3v4M15 3v4" />
          </svg>
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="sr-only">{titulo}: </span>
          <span className="font-bold text-15 text-marino tabular-nums">
            {resumen}
          </span>{' '}
          <span className="flex flex-wrap gap-x-1 text-13 text-texto-2 tabular-nums">
            {bloques.map((b, n) => (
              <span
                key={`${b.tipo}${b.dia}${b.inicio}`}
                className="whitespace-nowrap"
              >
                {n > 0 && ' · '}({b.tipo}) {textoBloque(b)}
              </span>
            ))}
          </span>
        </span>
        <span
          aria-hidden="true"
          className="ml-auto flex flex-none items-center gap-1 pl-2 font-semibold text-13 text-marino-2"
        >
          {par && !completada ? 'Cambiar' : 'Ver'}
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="-rotate-90 group-open:rotate-0 motion-safe:transition-transform"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </summary>
      <fieldset className="mt-3 flex min-w-0 flex-col gap-3">
        <legend className="sr-only">{titulo}</legend>
        {curso.secciones.map((s) => (
          <fieldset
            key={s.id}
            className="min-w-0 rounded-lg border border-borde bg-superficie"
          >
            <legend className="float-left flex w-full flex-col gap-2 rounded-t-lg border-borde border-b bg-accion-suave/60 px-4 py-3">
              <span className="flex items-center gap-3">
                <span className="font-bold text-16 text-marino tabular-nums">
                  {s.codigo}
                </span>{' '}
                <span className="ml-auto">
                  <CuposLibres libres={s.libres} cupo={s.cupo} />
                </span>
              </span>{' '}
              <Bloques bloques={s.bloques} />
            </legend>
            <div className="clear-left m-3 flex flex-col gap-2 border-accion-suave border-l-2 pl-3">
              {(s.grupos.length ? s.grupos : [null]).map((g) => {
                const valor = { seccion: s.id, grupo: g?.id ?? null }
                const elegido = par !== null && igual(par, valor)
                const lleno =
                  (!s.libres && curso.elegida?.seccion !== s.id) ||
                  (g !== null && !g.libres)
                return (
                  <label
                    key={g?.id ?? s.id}
                    className={cn(
                      'relative flex items-start gap-3 rounded-lg border p-3 has-focus-visible:outline-2 has-focus-visible:outline-accion has-focus-visible:outline-offset-2 motion-safe:transition-colors',
                      elegido
                        ? 'border-marino bg-marino text-fondo'
                        : completada
                          ? cn(
                              'cursor-default',
                              lleno
                                ? 'border-transparent bg-atenuado text-texto-2'
                                : 'border-borde bg-superficie',
                            )
                          : lleno
                            ? 'cursor-not-allowed border-transparent bg-atenuado text-texto-2'
                            : bloqueada
                              ? 'cursor-progress border-borde bg-superficie'
                              : 'cursor-pointer border-borde bg-superficie hover:border-accion hover:bg-accion-suave/40',
                    )}
                  >
                    <input
                      type="radio"
                      name={nombre}
                      checked={elegido}
                      disabled={completada || (lleno && !elegido)}
                      aria-disabled={bloqueada || undefined}
                      onChange={() => {
                        if (!bloqueada) alElegir(valor)
                      }}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className="flex size-6 flex-none items-center justify-center"
                    >
                      <span
                        className={cn(
                          'flex size-5 items-center justify-center rounded-full border-2',
                          elegido
                            ? 'border-fondo bg-fondo text-marino'
                            : lleno
                              ? 'border-borde'
                              : 'border-borde-campo',
                        )}
                      >
                        {elegido && (
                          <svg
                            aria-hidden="true"
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M5 12.5l4.5 4.5L19 7.5" />
                          </svg>
                        )}
                      </span>
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="flex min-h-6 items-center gap-2">
                        <span className="font-bold text-15 tabular-nums">
                          {g ? g.codigo : `Elegir ${s.codigo}`}
                        </span>
                        {lleno && !elegido && (
                          <>
                            {' '}
                            <span className="inline-flex h-6 items-center rounded-sm bg-superficie px-2 font-semibold text-13">
                              Lleno
                            </span>
                          </>
                        )}
                        {g && (
                          <>
                            {' '}
                            <span className="ml-auto">
                              <CuposLibres
                                libres={g.libres}
                                cupo={g.cupo}
                                sobreMarino={elegido}
                              />
                            </span>
                          </>
                        )}
                      </span>{' '}
                      {g && (
                        <Bloques bloques={g.bloques} sobreMarino={elegido} />
                      )}
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        ))}
      </fieldset>
    </details>
  )
}

/** Un renglón por bloque: «L · Laboratorio» y, con un reloj, «Mié 13:50–17:10». */
function Bloques({
  bloques,
  sobreMarino = false,
}: {
  bloques: Bloque[]
  sobreMarino?: boolean
}) {
  return (
    <span className="flex flex-col gap-1">
      {bloques.map((b) => (
        <span
          key={`${b.tipo}${b.dia}${b.inicio}`}
          className="flex flex-wrap items-center gap-x-2 gap-y-1"
        >
          <span
            className={cn(
              'inline-flex h-6 items-center gap-1 rounded-sm px-2 font-semibold text-13',
              sobreMarino
                ? 'bg-fondo/15 text-fondo'
                : 'bg-accion-suave text-marino-2',
            )}
          >
            <span aria-hidden="true">{b.tipo} ·</span>
            {TIPOS[b.tipo].largo}
          </span>{' '}
          <span
            className={cn(
              'inline-flex items-center gap-1 text-14 tabular-nums',
              sobreMarino ? 'text-sobre-marino-tenue' : 'text-texto-2',
            )}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="8.5" />
              <path d="M12 7.5V12l3 2" />
            </svg>
            {textoBloque(b)}
          </span>
        </span>
      ))}
    </span>
  )
}

/**
 * «21/22» (libres/cupo) con una barra de lo libre; con 0 libres, la barra vacía y el
 * estilo de lleno. La barra es decorativa: el texto para lectores de pantalla ya da la cifra.
 */
function CuposLibres({
  libres,
  cupo,
  sobreMarino = false,
}: {
  libres: number
  cupo: number
  sobreMarino?: boolean
}) {
  const libre = cupo ? (libres / cupo) * 100 : 0
  return (
    <span
      className={cn(
        'inline-flex h-6 flex-none items-center gap-2 rounded-sm px-2 font-semibold text-14 tabular-nums',
        sobreMarino
          ? 'text-fondo'
          : libres
            ? 'text-marino'
            : 'bg-atenuado text-texto-2',
      )}
    >
      <span aria-hidden="true">
        {libres}/{cupo}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'h-1.5 w-8 overflow-hidden rounded-full',
          sobreMarino ? 'bg-fondo/25' : 'bg-borde',
        )}
      >
        <span
          className={cn(
            'block h-full rounded-full motion-safe:transition-[width]',
            sobreMarino ? 'bg-fondo' : 'bg-marino-2',
          )}
          style={{ width: `${libre}%` }}
        />
      </span>
      <span className="sr-only">
        {libres} {libres === 1 ? 'cupo libre' : 'cupos libres'} de {cupo}
      </span>
    </span>
  )
}
