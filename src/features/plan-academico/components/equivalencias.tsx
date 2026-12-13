import type { components } from '@/lib/api/schema'
import { foco } from '@/utils/estilos'
import { type Curso, planCorto } from '../utils/formato'

type Datos = components['schemas']['Equivalencias']

const TIPO = {
  directa: ['Directa', 'bg-exito-suave text-exito'],
  contenido: ['Por contenido', 'bg-accion-suave text-marino-2'],
  ninguna: ['Sin equivalencia', 'bg-atenuado text-texto-2'],
} as const

// «Tu situación» sale del `estado` del curso; no promete convalidación.
const SITUACION: Record<Curso['estado'], string> = {
  aprobado: 'Aprobado',
  cursando: 'En curso',
  habilitado: 'Por llevar',
  pendiente: 'Por llevar',
}

const th = 'px-3.5 py-3 font-semibold'
const codigo = 'font-semibold text-marino-2 tabular-nums'

/** Cada curso del plan del alumno frente a su equivalente en el plan destino. */
export function Equivalencias({
  equivalencias,
  planOrigen,
  cursos,
}: {
  equivalencias: Datos
  planOrigen: string
  cursos: Curso[]
}) {
  const porCodigo = new Map(cursos.map((c) => [c.codigo, c]))
  return (
    <section
      aria-label={`Equivalencias con el ${planCorto(equivalencias.plan)}`}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: la región se desplaza con el teclado (guía responsive-table).
      tabIndex={0}
      className={`overflow-x-auto ${foco}`}
    >
      <table className="w-full min-w-225 border-collapse text-15">
        <thead>
          <tr className="bg-accion-suave text-left text-marino">
            <th scope="col" className={`${th} pl-5.5`}>
              {planOrigen}
            </th>
            <th scope="col" className={`${th} text-right`}>
              Créd.
            </th>
            <th scope="col" className={th}>
              {equivalencias.plan}
            </th>
            <th scope="col" className={`${th} text-right`}>
              Créd.
            </th>
            <th scope="col" className={th}>
              Equivalencia
            </th>
            <th scope="col" className={`${th} pr-5.5`}>
              Tu situación
            </th>
          </tr>
        </thead>
        <tbody>
          {equivalencias.filas.map((f) => {
            const curso = porCodigo.get(f.codigo)
            const [texto, clases] = TIPO[f.tipo ?? 'ninguna']
            return (
              <tr key={f.codigo} className="h-13.5 border-atenuado border-t">
                <td className="py-1 pr-3.5 pl-5.5">
                  <span className={codigo}>{f.codigo}</span> · {curso?.nombre}
                </td>
                <td className="px-3.5 text-right tabular-nums">
                  {curso?.creditos}
                </td>
                <td className="px-3.5">
                  {f.equivalente ? (
                    <>
                      <span className={codigo}>{f.equivalente.codigo}</span> ·{' '}
                      {f.equivalente.nombre}
                    </>
                  ) : (
                    <span className="text-texto-2">
                      Sin equivalente en el {planCorto(equivalencias.plan)}
                    </span>
                  )}
                </td>
                <td className="px-3.5 text-right tabular-nums">
                  {f.equivalente?.creditos ?? '—'}
                </td>
                <td className="px-3.5">
                  <span
                    className={`inline-flex h-6 items-center rounded-sm px-2.5 font-semibold text-13 ${clases}`}
                  >
                    {texto}
                  </span>
                </td>
                <td
                  className={`pr-5.5 pl-3.5 ${curso?.estado === 'aprobado' ? 'font-semibold text-exito' : 'text-texto-2'}`}
                >
                  {curso && SITUACION[curso.estado]}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
