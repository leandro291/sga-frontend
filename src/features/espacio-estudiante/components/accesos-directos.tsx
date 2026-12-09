import { cn } from '@/lib/utils'
import { ACCESOS } from '../utils/contenido'
import { foco } from '../utils/estilos'

/**
 * Enlaces a servicios fuera del sistema. En escritorio van en una tarjeta con
 * su rótulo; en el celular, sueltos bajo el título «Accesos directos».
 */
export function AccesosDirectos({ className }: { className?: string }) {
  return (
    <section
      aria-label="Accesos directos"
      className={cn(
        'flex flex-col lg:overflow-hidden lg:rounded-lg lg:border lg:border-borde lg:bg-superficie',
        className,
      )}
    >
      <h2 className="mb-3 font-bold text-16 text-marino lg:hidden">
        Accesos directos
      </h2>
      <div className="flex h-13 items-center border-borde border-b px-8 max-lg:hidden">
        <h2 className="font-semibold text-16 text-marino">
          Enlaces estudiantiles
        </h2>
      </div>
      <div className="flex flex-col gap-4 lg:p-6">
        <p
          aria-hidden="true"
          className="flex items-center gap-2 font-semibold text-13 text-marino uppercase tracking-wider max-lg:hidden"
        >
          <span className="h-3.5 w-1 rounded-full bg-accion" />
          Accesos directos
        </p>
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">
          {ACCESOS.map((a) => (
            <li key={a.url} className="flex">
              <a
                href={a.url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  'relative flex min-h-24 w-full flex-col gap-3 rounded-lg border border-borde bg-superficie p-4 font-semibold text-15 text-texto hover:border-accion lg:min-h-28 lg:gap-4',
                  foco,
                )}
              >
                <span className="flex size-9 items-center justify-center rounded-md bg-accion-suave text-marino-2 lg:h-11 lg:w-10">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d={a.icono} />
                  </svg>
                </span>
                <span className="leading-snug">
                  {a.titulo}
                  <span className="sr-only"> (se abre en otra pestaña)</span>
                </span>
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
                  className="absolute top-3 right-3 text-texto-2"
                >
                  <path d="M8 16L16 8M9 8h7v7" />
                </svg>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
