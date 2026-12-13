import { Link, useNavigate } from '@tanstack/react-router'
import type { components } from '@/lib/api/schema'
import { foco } from '@/utils/estilos'

type PlanDeLaCarrera = components['schemas']['PlanDeLaCarrera']

/**
 * Los planes de la carrera. Se elige uno por su nombre (enlace) o con un clic en la fila;
 * el elegido va marcado y el del alumno (`propio`) dice «Tu plan».
 */
export function PlanesDeEstudio({
  planes,
  elegido,
}: {
  planes: PlanDeLaCarrera[]
  elegido: number | undefined
}) {
  const navigate = useNavigate()
  return (
    <section
      aria-labelledby="planes-titulo"
      className="overflow-hidden rounded-lg border border-borde bg-superficie"
    >
      <div className="flex min-h-13 items-center border-borde border-b px-5.5">
        <h2 id="planes-titulo" className="font-semibold text-16 text-marino">
          Planes de estudio · Ingeniería de Sistemas
        </h2>
      </div>
      <section
        aria-label="Lista de planes de estudio"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: la región se desplaza con el teclado (guía responsive-table).
        tabIndex={0}
        className={`overflow-x-auto ${foco}`}
      >
        <table className="w-full min-w-180 border-collapse text-15">
          <thead>
            <tr className="border-borde border-b text-left text-texto-2">
              <th scope="col" className="px-5.5 py-2.5 font-semibold">
                Plan
              </th>
              <th scope="col" className="px-3.5 py-2.5 font-semibold">
                Resolución
              </th>
              <th scope="col" className="px-3.5 py-2.5 font-semibold">
                Vigente desde
              </th>
              <th
                scope="col"
                className="px-3.5 py-2.5 text-right font-semibold"
              >
                Cursos
              </th>
              <th scope="col" className="py-2.5 pr-5.5 pl-3.5 font-semibold">
                Estado
              </th>
            </tr>
          </thead>
          <tbody>
            {planes.map((p) => {
              const visto = p.id === elegido
              const search = p.propio ? {} : { plan: p.id }
              return (
                // Con teclado se elige con el enlace del nombre.
                <tr
                  key={p.id}
                  aria-current={visto || undefined}
                  onClick={(e) => {
                    // El enlace ya navega solo.
                    if (!(e.target as Element).closest('a'))
                      navigate({ to: '/plan', search, resetScroll: false })
                  }}
                  className={`h-11 cursor-pointer border-atenuado border-b last:border-b-0 ${
                    visto ? 'bg-dorado-suave font-semibold' : 'hover:bg-fondo'
                  } ${!visto && p.estado === 'cerrado' ? 'text-texto-2' : ''}`}
                >
                  <td
                    className={`relative px-5.5 ${visto ? 'before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-resalte' : ''}`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Link
                        to="/plan"
                        search={search}
                        resetScroll={false}
                        activeOptions={{ exact: true }}
                        className={`inline-flex min-h-11 items-center rounded-sm font-semibold text-marino-2 underline-offset-4 hover:underline ${foco}`}
                      >
                        {p.nombre}
                      </Link>
                      {p.propio && (
                        <span className="inline-flex h-5 items-center rounded-sm bg-marino px-2.5 font-semibold text-12 text-fondo">
                          Tu plan
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="px-3.5 tabular-nums">{p.resolucion}</td>
                  <td className="px-3.5">{p.vigente_desde}</td>
                  <td className="px-3.5 text-right tabular-nums">{p.cursos}</td>
                  <td className="pr-5.5 pl-3.5 capitalize">{p.estado}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>
    </section>
  )
}
