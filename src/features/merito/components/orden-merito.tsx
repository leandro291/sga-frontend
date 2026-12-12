import type { ReactNode } from 'react'
import type { components } from '@/lib/api/schema'
import { enPodio } from '../utils/formato'
import { PanelMerito } from './panel-merito'
import { SelectorPeriodo } from './selector-periodo'

type Periodo = components['schemas']['PeriodoMerito']

/**
 * «Orden de Mérito»: el selector de año y periodo y el panel del periodo elegido. El
 * periodo elegido lo decide quien lo monta (la ruta); sin periodos, `elegido` falta.
 * `acciones` se llama una sola vez y solo en un periodo del podio (la 9.3 pone ahí sus botones).
 */
export function OrdenMerito({
  periodos,
  elegido,
  alElegir,
  acciones,
}: {
  periodos: Periodo[]
  elegido?: Periodo
  alElegir: (periodo: string) => void
  acciones?: (periodo: Periodo) => ReactNode
}) {
  const podio = !!elegido && enPodio(elegido.merito)
  return (
    <div className="flex flex-col gap-4 lg:gap-7">
      {elegido && (
        <SelectorPeriodo
          periodos={periodos}
          elegido={elegido}
          alElegir={alElegir}
        />
      )}
      <PanelMerito
        periodo={elegido}
        acciones={podio ? acciones?.(elegido) : undefined}
      />
    </div>
  )
}
