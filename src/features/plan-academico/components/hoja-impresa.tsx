import type { components } from '@/lib/api/schema'
import { cicloTitulo, promedio } from '../utils/formato'

type Plan = components['schemas']['PlanAcademico']

/**
 * Lo que sale en papel con «Imprimir plan» (`window.print()`): solo en impresión
 * (`hidden print:block`); el resto de la página lleva `print:hidden`.
 */
export function HojaImpresa({ plan, alumno }: { plan: Plan; alumno?: string }) {
  const datos: [string, string][] = [
    ['Estudiante', alumno ?? '—'],
    ['Código', plan.estudiante.codigo],
    ['Plan', plan.plan.nombre],
    ['Promedio ponderado', promedio(plan.resumen.promedio_ponderado)],
  ]
  return (
    <section aria-label="Hoja para imprimir" className="hidden print:block">
      <h2 className="px-5.5 font-bold text-20">Avance del plan de estudios</h2>
      <dl className="my-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 px-5.5 text-15">
        {datos.map(([etiqueta, valor]) => (
          <div key={etiqueta} className="contents">
            <dt className="text-texto-2">{etiqueta}</dt>
            <dd className="font-medium">{valor}</dd>
          </div>
        ))}
      </dl>
      <table className="w-full border-collapse text-15">
        <thead>
          <tr className="border-borde border-b text-left">
            <th scope="col" className="px-5.5 py-2 font-semibold">
              Ciclo
            </th>
            {['Cursos', 'Créditos', 'Aprobados', 'En curso', 'Por llevar'].map(
              (t) => (
                <th
                  key={t}
                  scope="col"
                  className="px-3.5 py-2 text-right font-semibold"
                >
                  {t}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {plan.ciclos.map((c) => (
            <tr key={c.ciclo} className="border-atenuado border-b">
              <th scope="row" className="px-5.5 py-2 text-left font-normal">
                {cicloTitulo(c.ciclo)}
              </th>
              {[
                c.cursos,
                c.creditos,
                c.aprobados,
                c.cursando,
                c.por_llevar,
              ].map((n, i) => (
                <td
                  // biome-ignore lint/suspicious/noArrayIndexKey: columnas fijas.
                  key={i}
                  className="px-3.5 py-2 text-right tabular-nums"
                >
                  {n}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
