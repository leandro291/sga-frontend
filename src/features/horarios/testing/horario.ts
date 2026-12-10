import type { components } from '@/lib/api/schema'

// Dos cursos de Alejandra. El jueves 3 de diciembre de 2026 a las 11:20 la
// teoría de Sistemas Digitales ya terminó y su práctica está en curso.
export const FECHA = '2026-12-03'
export const HORA = '11:20:03.123456'

export const CURSOS: components['schemas']['CursoCursado'][] = [
  {
    codigo: 'ISEE503',
    nombre: 'Programación Web II',
    seccion: '01S',
    docente: 'Ing. Rosa Huamaní',
    enlace_clase: 'https://meet.google.com/abc-defg-hij',
    horario: [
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
    horario: [
      {
        tipo: 'T',
        dia: 4,
        inicio: '08:00:00',
        fin: '09:40:00',
        aula: 'Aula 302',
        grupo: null,
      },
      {
        tipo: 'P',
        dia: 4,
        inicio: '09:40:00',
        fin: '13:00:00',
        aula: 'Aula 302',
        grupo: null,
      },
    ],
  },
]
