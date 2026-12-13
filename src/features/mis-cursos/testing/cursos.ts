import type { components } from '@/lib/api/schema'

// Parte de los cursos de Alejandra: el periodo en curso y uno finalizado.
export type Periodo = components['schemas']['PeriodoCursado']

export const URL_CURSOS = 'http://localhost:8000/api/v1/estudiante/cursos'

export const EN_CURSO: Periodo = {
  codigo: '2026B',
  inicio: '2026-08-31',
  fin: '2026-12-19',
  estado: 'en_curso',
  cursos: [
    {
      codigo: 'ISEE503',
      nombre: 'Programación Web II',
      seccion: '01S',
      docente: 'Ing. Rosa Huamaní',
      enlace_clase: 'https://meet.google.com/abc-defg-hij',
      horario: [
        {
          tipo: 'T',
          dia: 1,
          inicio: '13:50:00',
          fin: '15:30:00',
          aula: 'Aula 301',
          grupo: null,
        },
        {
          tipo: 'L',
          dia: 3,
          inicio: '08:00:00',
          fin: '11:20:00',
          aula: 'Lab. de Cómputo 2',
          grupo: '90G',
        },
      ],
    },
    {
      codigo: 'ISEE504',
      nombre: 'Sistemas Digitales',
      seccion: '02S',
      docente: 'Dr. Jorge Villanueva',
      enlace_clase: null,
      horario: [],
    },
  ],
}

export const FINALIZADO: Periodo = {
  codigo: '2026A',
  inicio: '2026-04-06',
  fin: '2026-07-25',
  estado: 'finalizado',
  cursos: [
    {
      codigo: 'ISEE402',
      nombre: 'Base de Datos II',
      seccion: '01S',
      docente: 'Mg. Pedro Cárdenas',
      enlace_clase: null,
      horario: [
        {
          tipo: 'P',
          dia: 6,
          inicio: '09:40:00',
          fin: '11:20:00',
          aula: 'Aula 108',
          grupo: null,
        },
      ],
    },
  ],
}

export const PERIODOS: Periodo[] = [EN_CURSO, FINALIZADO]
