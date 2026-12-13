import type { TonoEstado } from '@/components/chip-estado'
import { hhmm } from '@/components/clases-de-hoy'
import { TIPOS } from '@/components/horario-semanal'
import type { components } from '@/lib/api/schema'

export type Sesion = components['schemas']['Sesion']

export const claveDe = (s: Pick<Sesion, 'horario_id' | 'semana'>) =>
  `${s.horario_id}-${s.semana}`

/** «Ir a…»: la clase de ahora o, sin ella, la primera pendiente. */
export const destinoDe = (sesiones: Sesion[]) =>
  sesiones.find((s) => s.ahora) ??
  sesiones.find((s) => s.estado === 'pendiente')

/** Con la que abre la pantalla: el destino, la última registrada o la primera. */
export const sesionInicial = (sesiones: Sesion[]) =>
  destinoDe(sesiones) ??
  sesiones.findLast((s) => s.estado === 'registrada') ??
  sesiones[0]

type Estado = { texto: string; tono: TonoEstado; celda: string }

// `celda` pinta el botón de la rejilla y la muestra de la leyenda.
export const ESTADOS = {
  registrada: {
    texto: 'Registrada',
    tono: 'exito',
    celda: 'border-exito-suave bg-exito-suave text-exito',
  },
  enCurso: {
    texto: 'En curso',
    tono: 'en-curso',
    celda: 'border-resalte bg-resalte text-marino',
  },
  pendiente: {
    texto: 'Pendiente',
    tono: 'aviso',
    celda: 'border-aviso-suave bg-aviso-suave text-aviso',
  },
  programada: {
    texto: 'Programada',
    tono: 'programada',
    celda: 'border-borde-campo border-dashed bg-superficie text-texto-2',
  },
} satisfies Record<string, Estado>

/** Registrada gana; si no, la clase que está en curso. */
export const estadoDe = (s: Pick<Sesion, 'estado' | 'ahora'>): Estado =>
  ESTADOS[s.estado !== 'registrada' && s.ahora ? 'enCurso' : s.estado]

/** «(L) Laboratorio · Grupo 90G». */
export const textoTipo = (s: Pick<Sesion, 'tipo' | 'grupo'>) =>
  `(${s.tipo}) ${TIPOS[s.tipo].largo}${s.grupo ? ` · Grupo ${s.grupo}` : ''}`

/** «08:00 a 09:40». */
export const textoRango = (s: Pick<Sesion, 'inicio' | 'fin'>) =>
  `${hhmm(s.inicio)} a ${hhmm(s.fin)}`

// Hora de Lima fija: es la del servidor, no la del reloj del navegador.
const HORA = new Intl.DateTimeFormat('es-PE', {
  timeZone: 'America/Lima',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** `registrada_en` como «10:15». */
export const horaLima = (iso: string) => HORA.format(new Date(iso))
