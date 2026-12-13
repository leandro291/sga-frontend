import {
  ClasesDeHoy,
  PIE_ATENUADO,
  PIE_ENLACE,
} from '@/components/clases-de-hoy'
import { montar } from './montar'

// Las clases de ejemplo de #w-hoy del lienzo (jueves 3 de diciembre, 11:20).
const clases = [
  [
    '08:00:00',
    '09:40:00',
    'Sistemas Digitales',
    'T',
    'Aula 302',
    '02S',
    null,
    'terminada',
  ],
  [
    '09:40:00',
    '13:00:00',
    'Sistemas Digitales',
    'P',
    'Aula 302',
    '02S',
    null,
    'ahora',
  ],
  [
    '13:50:00',
    '15:30:00',
    'Base de Datos III',
    'T',
    'Aula 205',
    '01S',
    null,
    'pendiente',
  ],
  [
    '15:30:00',
    '18:50:00',
    'Base de Datos III',
    'L',
    'Lab. de Cómputo 3',
    '01S',
    '90G',
    'pendiente',
  ],
] as const

const lista = clases.map(
  ([inicio, fin, curso, tipo, aula, seccion, grupo, estado]) => ({
    inicio,
    fin,
    curso,
    tipo,
    aula,
    seccion,
    grupo,
    estado,
  }),
)

montar(
  <main className="flex max-w-lg flex-col gap-8 p-8 max-lg:p-4">
    <ClasesDeHoy
      fecha="2026-12-03"
      hora="11:20:00"
      clases={lista}
      pie={
        <a href="#horario" className={PIE_ENLACE}>
          Ver programación horaria
        </a>
      }
    />
    <ClasesDeHoy
      fecha="2026-12-06"
      hora="11:20:00"
      clases={[]}
      pie={<p className={PIE_ATENUADO}>No hay una clase en curso</p>}
    />
    <ClasesDeHoy fecha="2026-12-06" hora="11:20:00" clases={[]} />
  </main>,
)
