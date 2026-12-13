import type { LinkProps } from '@tanstack/react-router'
import type { components } from '@/lib/api/schema'
import { DERECHO_MATRICULA, soles } from '@/utils/moneda'
import { normalizar } from '@/utils/texto'

export type Persona = components['schemas']['Yo']
export type Rol = 'estudiante' | 'docente'

export interface Ventana {
  id: string
  titulo: string
  /** Atributo `d` del icono del lienzo (viewBox 24, trazo). */
  icono: string
  ayuda: string
  /** Solo las ventanas con pantalla; cada tarjeta 2.x–9.x añade la suya. */
  ruta?: LinkProps['to']
}

export interface Carpeta {
  titulo: string
  ventanas: Ventana[]
}

export interface Alerta {
  titulo: string
  texto: string
  fecha: string
  ventana: Ventana
}

const CAL = 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5'
const HOJA = 'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h5'
const HORARIO = `${CAL}M8 14h2M12 14h2M8 17h2`
const ASISTENCIA = `${CAL}M9 15l2 2 4-4`

export const INICIO: Ventana = {
  id: 'inicio',
  titulo: 'Espacio de trabajo',
  icono: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  ayuda: 'Tus clases de hoy, avisos y accesos a las ventanas que más usas.',
  ruta: '/',
}

const V = {
  matricula: {
    id: 'matricula',
    titulo: 'Matrícula',
    icono: 'M9 3h6v4H9zM9 5H6v16h12V5h-3M9 14l2 2 4-4',
    ayuda:
      'Elige cursos y secciones. La validación indica qué falta para completar la matrícula.',
    ruta: '/matricula',
  },
  deudas: {
    id: 'deudas',
    titulo: 'Deudas y pagos',
    icono:
      'M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4zM4 7V6a2 2 0 0 1 2-2h10v3M16 13.5h.01',
    ayuda:
      'Tus deudas pendientes con su código de pago y los pagos que ya hiciste.',
    ruta: '/deudas',
  },
  cursos: {
    id: 'cursos',
    titulo: 'Mis Cursos',
    icono:
      'M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z',
    ayuda: 'Tus cursos del periodo con horario, aula y docente.',
    ruta: '/cursos',
  },
  horario: {
    id: 'horario',
    titulo: 'Programación Horaria',
    icono: HORARIO,
    ayuda: 'Tus clases de la semana. Elige una clase para ver su detalle.',
    ruta: '/horario',
  },
  material: {
    id: 'material',
    titulo: 'Sílabo y material',
    icono: HOJA,
    ayuda: 'El sílabo y el material de cada semana que publica tu docente.',
    ruta: '/material',
  },
  notas: {
    id: 'notas',
    titulo: 'Registro de Calificaciones',
    icono: 'M2 9l10-5 10 5-10 5zM6 11.5V16c3.5 2.5 8.5 2.5 12 0v-4.5M22 9v5',
    ayuda: 'Tus notas por unidad y la fórmula del promedio final.',
    ruta: '/calificaciones',
  },
  asistencia: {
    id: 'asistencia',
    titulo: 'Registro de Asistencia',
    icono: ASISTENCIA,
    ayuda: 'Tu asistencia por semana en cada sección.',
    ruta: '/asistencia',
  },
  plan: {
    id: 'plan',
    titulo: 'Plan Académico',
    icono: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
    ayuda: 'Tu avance en el plan de estudios, ciclo por ciclo.',
    ruta: '/plan',
  },
  merito: {
    id: 'merito',
    titulo: 'Orden de Mérito',
    icono:
      'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M8 20h8M10 17h4',
    ayuda:
      'Tu puesto en el orden de mérito de cada periodo. Si quedaste en el podio, puedes descargar tu reconocimiento.',
    ruta: '/merito',
  },
  dsecs: {
    id: 'dsecs',
    titulo: 'Secciones y alumnos',
    icono:
      'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M17 14.5a6 6 0 0 1 5 6.5',
    ayuda:
      'Tus secciones del periodo con la lista de alumnos, su asistencia y su promedio parcial.',
    ruta: '/secciones',
  },
  dhor: {
    id: 'dhor',
    titulo: 'Programación Horaria',
    icono: HORARIO,
    ayuda:
      'Tus clases de la semana. Elige una clase para ver su detalle y abrir su registro.',
    ruta: '/horario',
  },
  dnotas: {
    id: 'dnotas',
    titulo: 'Registro de Notas',
    icono: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
    ayuda:
      'Registra y publica las notas de tus secciones. La fórmula define el promedio final.',
    ruta: '/notas',
  },
  dasis: {
    id: 'dasis',
    titulo: 'Registro de Asistencia',
    icono: ASISTENCIA,
    ayuda: 'Marca la asistencia de la sesión y guárdala al terminar.',
    ruta: '/asistencia',
  },
  dmat: {
    id: 'dmat',
    titulo: 'Material de clase',
    icono: HOJA,
    ruta: '/material-clase',
    ayuda: 'Sube y ordena el material de cada semana de tus secciones.',
  },
} satisfies Record<string, Ventana>

export const CARPETAS: Record<Rol, Carpeta[]> = {
  estudiante: [
    { titulo: 'Matrícula y pagos', ventanas: [V.matricula, V.deudas] },
    { titulo: 'Mis clases', ventanas: [V.cursos, V.horario, V.material] },
    { titulo: 'Notas y asistencia', ventanas: [V.notas, V.asistencia] },
    { titulo: 'Avance académico', ventanas: [V.plan, V.merito] },
  ],
  docente: [
    { titulo: 'Carga académica', ventanas: [V.dsecs, V.dhor] },
    { titulo: 'Evaluación y notas', ventanas: [V.dnotas] },
    { titulo: 'Clase', ventanas: [V.dasis, V.dmat] },
  ],
}

/** La ruta de una ventana (`id` es único entre los dos roles), si ya tiene pantalla. */
export const rutaDe = (id: string) =>
  Object.values(CARPETAS)
    .flat()
    .flatMap((c) => c.ventanas)
    .find((v) => v.id === id)?.ruta

// Texto fijo (RF-44 simplificado): no reaccionan a datos reales.
export const ALERTAS: Record<Rol, Alerta[]> = {
  estudiante: [
    {
      titulo: 'Notas publicadas',
      texto: 'ISEE504 Sistemas Digitales · Unidad 3',
      fecha: '27 nov',
      ventana: V.notas,
    },
    {
      titulo: 'Pago pendiente',
      texto: `Derecho de matrícula 2027A · ${soles(DERECHO_MATRICULA)}`,
      fecha: '01 dic',
      ventana: V.deudas,
    },
  ],
  docente: [
    {
      titulo: 'Plazo de notas',
      texto: 'Unidad 4 de tus 3 secciones · vence el 18 dic',
      fecha: '01 dic',
      ventana: V.dnotas,
    },
  ],
}

export const ETIQUETA_ROL: Record<Rol, string> = {
  estudiante: 'Alumno',
  docente: 'Docente',
}

export const EJEMPLO_BUSCADOR: Record<Rol, string> = {
  estudiante: 'Ir a una ventana: Matrícula, Calificaciones…',
  docente: 'Ir a una ventana: Notas, Asistencia…',
}

// El backend ya filtra los roles; el front solo oculta menús (SYSTEM-DESIGN §9).
export function rolDe(roles: string[]): Rol | null {
  if (roles.includes('docente')) return 'docente'
  if (roles.includes('estudiante')) return 'estudiante'
  return null
}

export const nombreCorto = (p: Persona) => `${p.nombres} ${p.apellido_paterno}`
export const nombreCompleto = (p: Persona) =>
  `${p.nombres} ${p.apellido_paterno} ${p.apellido_materno}`
export const iniciales = (p: Persona) =>
  `${p.nombres[0] ?? ''}${p.apellido_paterno[0] ?? ''}`.toUpperCase()

export function filtrar(carpetas: Carpeta[], consulta: string): Carpeta[] {
  const q = normalizar(consulta.trim())
  if (!q) return carpetas
  return carpetas
    .map((c) => ({
      ...c,
      ventanas: c.ventanas.filter((v) => normalizar(v.titulo).includes(q)),
    }))
    .filter((c) => c.ventanas.length > 0)
}

export function ventanaDeRuta(carpetas: Carpeta[], ruta: string) {
  return [INICIO, ...carpetas.flatMap((c) => c.ventanas)].find(
    (v) => v.ruta === ruta,
  )
}
