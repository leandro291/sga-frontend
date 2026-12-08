import { useState } from 'react'
import { VisorPDF } from '@/components/visor-pdf'
import { montar } from './montar'

function Muestra() {
  const [abierto, setAbierto] = useState(false)
  return (
    <main className="flex flex-col items-start gap-6 p-8 max-lg:p-4">
      <h1 className="font-semibold text-20 text-marino">Visor de PDF</h1>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setAbierto(true)}
        className="h-11 rounded-md bg-accion px-5 font-semibold text-15 text-superficie focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2"
      >
        Ver constancia
      </button>
      <VisorPDF
        nombre="Constancia_Matricula_2027A_2415210318.pdf"
        url="/muestras/ejemplo.pdf"
        abierto={abierto}
        alCerrar={() => setAbierto(false)}
      />
    </main>
  )
}

montar(<Muestra />)
