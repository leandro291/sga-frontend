import { useState } from 'react'
import { HorarioSemanal, type Sesion } from '@/components/horario-semanal'
import { montar } from './montar'

// Semana de Alejandra de Horario.dc.html: jueves 3 de diciembre de 2026, 10:00.
const CURSOS: Record<string, string> = {
  ISEE501: 'Costos y Presupuesto',
  ISEE502: 'Investigación de Operaciones',
  ISEE503: 'Programación Web II',
  ISEE504: 'Sistemas Digitales',
  ISEE505: 'Base de Datos III',
}

const sesiones: Sesion[] = (
  [
    ['ISEE501', 1, '08:00', '11:20', 'T', 'Aula 204'],
    ['ISEE501', 2, '11:20', '13:00', 'P', 'Aula 204'],
    ['ISEE502', 2, '08:00', '11:20', 'T', 'Aula 205'],
    ['ISEE502', 3, '13:50', '15:30', 'P', 'Aula 108'],
    ['ISEE503', 1, '13:50', '15:30', 'T', 'Aula 301'],
    ['ISEE503', 3, '08:00', '11:20', 'L', 'Lab. de Cómputo 2'],
    ['ISEE504', 4, '08:00', '09:40', 'T', 'Aula 302'],
    ['ISEE504', 4, '09:40', '13:00', 'P', 'Aula 302'],
    ['ISEE505', 4, '13:50', '15:30', 'T', 'Aula 205'],
    ['ISEE505', 4, '15:30', '18:50', 'L', 'Lab. de Cómputo 3'],
  ] as const
).map(([curso, dia, inicio, fin, tipo, aula]) => ({
  id: `${curso}-${tipo}`,
  dia,
  inicio,
  fin,
  tipo,
  curso,
  nombre: CURSOS[curso],
  aula,
}))

function Muestra() {
  const [elegida, setElegida] = useState('ISEE504-P')
  return (
    <main className="lg:p-8">
      <section
        aria-label="Horario de la semana"
        className="lg:rounded-lg lg:border lg:border-borde lg:bg-superficie"
      >
        <HorarioSemanal
          sesiones={sesiones}
          lunes={new Date(2026, 10, 30)}
          ahora={new Date(2026, 11, 3, 10, 0)}
          seleccionada={elegida}
          alElegir={setElegida}
        />
      </section>
    </main>
  )
}

montar(<Muestra />)
