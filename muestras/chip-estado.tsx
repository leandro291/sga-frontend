import { ChipEstado, type TonoEstado } from '@/components/chip-estado'
import { montar } from './montar'

// «Estados de documento» del Sistema visual del lienzo y la situación de un
// curso en Matricula.dc.html.
const ESTADOS: [TonoEstado, string][] = [
  ['exito', 'Completado'],
  ['exito', 'Finalizado'],
  ['en-curso', 'En curso'],
  ['en-proceso', 'En proceso'],
  ['borrador', 'Borrador'],
  ['pendiente', 'Pendiente'],
  ['aviso', 'Cupo lleno'],
  ['aviso', 'Cruce de horario'],
  ['peligro', 'Desaprobado'],
  ['peligro', 'Deuda pendiente'],
  ['elegido', 'Elegido'],
  ['bloqueado', 'Prerrequisito pendiente'],
  ['pendiente', 'Sin secciones'],
]

const chips = ESTADOS.map(([tono, texto]) => (
  <li key={texto}>
    <ChipEstado tono={tono}>{texto}</ChipEstado>
  </li>
))

montar(
  <main className="flex flex-col gap-8 p-8">
    <h1 className="font-semibold text-20 text-marino">Estados de documento</h1>
    <ul className="flex flex-wrap gap-2.5">{chips}</ul>
    <ul className="flex flex-wrap gap-2.5 rounded-lg bg-marino p-6">{chips}</ul>
  </main>,
)
