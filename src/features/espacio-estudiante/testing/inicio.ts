import type { components } from '@/lib/api/schema'

// La portada de Alejandra el jueves 3 de diciembre de 2026 a las 11:20.
export type Inicio = components['schemas']['InicioEstudiante']

export const URL_INICIO = 'http://localhost:8000/api/v1/estudiante/inicio'

export const SIGUIENTE: NonNullable<Inicio['siguiente']> = {
  periodo: '2027A',
  plazo_inicio: '2027-03-15',
  plazo_fin: '2027-03-26',
  estado: 'borrador',
}

export const INICIO: Inicio = {
  fecha: '2026-12-03',
  hora: '11:20:03.123456',
  periodo: '2026B',
  clases: [
    {
      curso: 'Sistemas Digitales',
      tipo: 'T',
      inicio: '08:00:00',
      fin: '09:40:00',
      aula: 'Aula 302',
      seccion: '02S',
      grupo: null,
      estado: 'terminada',
    },
    {
      curso: 'Sistemas Digitales',
      tipo: 'P',
      inicio: '09:40:00',
      fin: '13:00:00',
      aula: 'Aula 302',
      seccion: '02S',
      grupo: null,
      estado: 'ahora',
    },
    {
      curso: 'Base de Datos III',
      tipo: 'T',
      inicio: '13:50:00',
      fin: '15:30:00',
      aula: 'Aula 205',
      seccion: '01S',
      grupo: null,
      estado: 'pendiente',
    },
    {
      curso: 'Base de Datos III',
      tipo: 'L',
      inicio: '15:30:00',
      fin: '18:50:00',
      aula: 'Lab. de Cómputo 3',
      seccion: '01S',
      grupo: '90G',
      estado: 'pendiente',
    },
  ],
  matricula: {
    numero: '52-1041877',
    estado: 'completado',
    cursos: 5,
    plan: 'Plan de estudios 2023',
  },
  deuda_pendiente: true,
  siguiente: SIGUIENTE,
}
