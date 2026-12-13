import { useState } from 'react'
import type { components } from '@/lib/api/schema'
import { foco } from '@/utils/estilos'
import {
  type CicloPlan,
  cicloCorto,
  cicloTitulo,
  resumenCiclo,
  tipoDeHoras,
} from '../utils/formato'
import { EstadoCurso } from './estado-curso'

type Plan = components['schemas']['PlanAcademico']

// La marca del botón de cada ciclo, con las cuentas de `ciclos[]`.
function marca(c: CicloPlan) {
  if (c.aprobados === c.cursos)
    return { palabra: 'aprobado', barra: 'bg-exito' }
  if (c.cursando > 0) return { palabra: 'en curso', barra: 'bg-resalte' }
  return { palabra: 'por llevar', barra: 'bg-transparent' }
}

/** Celular de «Plan Académico»: tira de ciclos y una tarjeta por curso; sin filtros ni detalle. */
export function PlanMovil({ plan }: { plan: Plan }) {
  const { ciclos, cursos, estudiante } = plan
  const [elegido, setElegido] = useState(
    estudiante.ciclo_actual ?? ciclos[0]?.ciclo,
  )
  const ciclo = ciclos.find((c) => c.ciclo === elegido)

  return (
    <div className="lg:hidden">
      <div className="border-borde border-b bg-superficie">
        {/* biome-ignore lint/a11y/useSemanticElements: grupo de botones, no un formulario */}
        <div
          role="group"
          aria-label="Elegir ciclo"
          className="flex gap-1.5 overflow-x-auto px-3 pt-2.5 pb-2"
        >
          {ciclos.map((c) => {
            const { palabra, barra } = marca(c)
            const activo = c.ciclo === elegido
            return (
              <button
                key={c.ciclo}
                type="button"
                aria-pressed={activo}
                aria-label={`Ciclo ${String(c.ciclo).padStart(2, '0')}, ${palabra}`}
                onClick={() => setElegido(c.ciclo)}
                className={`flex size-11 flex-none flex-col items-center justify-center gap-1 rounded-lg border font-semibold text-15 tabular-nums ${foco} ${
                  activo
                    ? 'border-marino bg-marino text-fondo'
                    : 'border-borde-campo bg-superficie text-texto'
                }`}
              >
                {String(c.ciclo).padStart(2, '0')}
                <span
                  aria-hidden="true"
                  className={`h-0.75 w-3.5 rounded-xs ${barra}`}
                />
              </button>
            )
          })}
        </div>
        {estudiante.ciclo_actual !== null && (
          <p className="px-3.5 pb-2.5 text-13 text-texto-2">
            Ciclo actual: {cicloCorto(estudiante.ciclo_actual)}
          </p>
        )}
      </div>
      {ciclo && (
        <div className="flex flex-col gap-2.5 p-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-bold text-17 text-marino">
              {cicloTitulo(ciclo.ciclo)}
            </h2>
            <p className="text-15 text-texto-2">{resumenCiclo(ciclo)}</p>
          </div>
          {cursos
            .filter((c) => c.ciclo === ciclo.ciclo)
            .map((c) => (
              <article
                key={c.codigo}
                className="flex flex-col gap-1.5 rounded-lg border border-borde bg-superficie px-3.5 py-3"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <h3 className="font-semibold text-15 leading-snug">
                    {c.nombre}
                  </h3>
                  <EstadoCurso curso={c} />
                </div>
                <p className="text-13 text-texto-2 tabular-nums">
                  <span className="font-semibold text-marino-2">
                    {c.codigo}
                  </span>{' '}
                  · {c.creditos} créditos ·{' '}
                  {c.condicion === 'electivo' ? 'Electivo' : 'Obligatorio'}
                </p>
                <p className="text-13 text-texto-2 tabular-nums">
                  {tipoDeHoras(c)} · T {c.horas_teoria} · P {c.horas_practica} ·
                  L {c.horas_laboratorio}
                </p>
                <p className="text-13 text-texto-2">
                  Requisitos:{' '}
                  <span className="font-medium text-texto tabular-nums">
                    {c.requisitos.length ? c.requisitos.join(', ') : 'ninguno'}
                  </span>
                </p>
              </article>
            ))}
        </div>
      )}
    </div>
  )
}
