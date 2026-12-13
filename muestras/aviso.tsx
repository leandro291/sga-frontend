import { useState } from 'react'
import { Aviso, Avisos } from '@/components/aviso'
import { montar } from './montar'

// Textos de Matricula.dc.html.
const boton =
  'h-11 rounded-md border border-borde-campo bg-superficie px-4 font-semibold text-15 text-marino focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2'

function Muestra() {
  const [error, setError] = useState(true)
  const [exito, setExito] = useState(true)
  return (
    <main className="flex flex-col gap-6 p-8 max-lg:p-4">
      <h1 className="font-semibold text-20 text-marino">Avisos</h1>
      <div className="flex flex-wrap gap-3">
        <button type="button" className={boton} onClick={() => setError(true)}>
          Mostrar error
        </button>
        <button type="button" className={boton} onClick={() => setExito(true)}>
          Mostrar éxito
        </button>
      </div>
      <Avisos>
        {error && (
          <Aviso
            tono="peligro"
            titulo="No se pudo completar la matrícula"
            detalle={
              <ul className="list-disc pl-6 leading-normal">
                <li>Resolver el cruce</li>
                <li>Pagar el derecho de matrícula</li>
              </ul>
            }
            accion={
              <a href="#deudas" className="font-semibold text-accion">
                Ver deudas y pagos
              </a>
            }
            alCerrar={() => setError(false)}
          />
        )}
        {exito && (
          <Aviso
            tono="exito"
            titulo="Matrícula completada"
            detalle="N.º 52-1068204 · 2027A · 20 créditos en 5 cursos"
            accion={
              <button type="button" className={boton}>
                Imprimir constancia
              </button>
            }
            alCerrar={() => setExito(false)}
          />
        )}
      </Avisos>
    </main>
  )
}

montar(<Muestra />)
