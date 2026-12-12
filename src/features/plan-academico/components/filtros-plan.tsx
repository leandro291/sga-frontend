import { foco } from '@/utils/estilos'
import type { Filtro } from '../utils/formato'

const FILTROS: [Filtro, string][] = [
  ['todos', 'Todos'],
  ['aprobado', 'Aprobados'],
  ['cursando', 'En curso'],
  ['habilitado', 'Habilitados'],
  ['pendiente', 'Pendientes'],
]

/** Búsqueda por código o curso, filtro por estado (con conteo) y «Expandir/Contraer todos». */
export function FiltrosPlan({
  consulta,
  alBuscar,
  filtro,
  alFiltrar,
  conteos,
  filtrando,
  todosAbiertos,
  alAlternarTodos,
}: {
  consulta: string
  alBuscar: (q: string) => void
  filtro: Filtro
  alFiltrar: (f: Filtro) => void
  conteos: Record<Filtro, number>
  filtrando: boolean
  todosAbiertos: boolean
  alAlternarTodos: () => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-3.5 border-borde border-b px-5.5 py-4">
      <label className="flex h-11 min-w-0 flex-[0_1_17.5rem] items-center gap-2.5 rounded-lg border border-borde-campo px-3.5 text-texto-2 focus-within:outline-2 focus-within:outline-accion focus-within:outline-offset-2">
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 5h16l-6 7v6l-4 2v-8z" />
        </svg>
        <input
          type="search"
          aria-label="Filtrar por código o curso"
          placeholder="Filtrar por código o curso"
          value={consulta}
          onChange={(e) => alBuscar(e.target.value)}
          className="min-w-0 flex-1 bg-transparent text-15 text-texto outline-none placeholder:text-texto-2"
        />
      </label>
      {/* biome-ignore lint/a11y/useSemanticElements: grupo de botones, no un formulario */}
      <div
        role="group"
        aria-label="Filtrar por estado"
        className="flex flex-wrap gap-2"
      >
        {FILTROS.map(([f, texto]) => (
          <button
            key={f}
            type="button"
            aria-pressed={filtro === f}
            onClick={() => alFiltrar(f)}
            className={`flex h-11 items-center gap-2 rounded-full border px-3.5 font-semibold text-15 ${foco} ${
              filtro === f
                ? 'border-marino bg-marino text-fondo'
                : 'border-borde-campo bg-superficie text-texto'
            }`}
          >
            {texto}
            <span
              className={`font-medium tabular-nums ${filtro === f ? 'text-sobre-marino-tenue' : 'text-texto-2'}`}
            >
              {conteos[f]}
            </span>
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={filtrando}
        onClick={alAlternarTodos}
        className={`ml-auto h-11 rounded-lg px-3.5 font-semibold text-15 text-accion hover:text-marino-2 disabled:text-texto-2 ${foco}`}
      >
        {todosAbiertos
          ? 'Contraer todos los ciclos'
          : 'Expandir todos los ciclos'}
      </button>
    </div>
  )
}
