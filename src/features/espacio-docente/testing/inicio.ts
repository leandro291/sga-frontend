import type { components } from '@/lib/api/schema'

// La portada del Dr. Villanueva el jueves 3 de diciembre de 2026 a las 11:20 (seed del back).
export type Inicio = components['schemas']['InicioDocente']

export const URL_INICIO = 'http://localhost:8000/api/v1/docente/inicio'

const evento = (
  nombre: string,
  inicio: string,
  fin: string,
  estado: Inicio['calendario'][number]['estado'],
) => ({ nombre, inicio, fin, estado })

export const INICIO: Inicio = {
  fecha: '2026-12-03',
  hora: '11:20:03.123456',
  periodo: '2026B',
  secciones: [
    { id: 1, curso_nombre: 'Física II', seccion: '03S', dias: [5] },
    { id: 2, curso_nombre: 'Sistemas Digitales', seccion: '01S', dias: [2, 3] },
    { id: 3, curso_nombre: 'Sistemas Digitales', seccion: '02S', dias: [4] },
  ],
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
  ],
  calendario: [
    evento('Matrícula', '2026-08-17', '2026-08-28', 'pasado'),
    evento('Clases', '2026-08-31', '2026-12-19', 'en_curso'),
    evento(
      'Fin del registro de la Unidad 1',
      '2026-09-25',
      '2026-09-25',
      'pasado',
    ),
    evento('Evaluaciones parciales', '2026-10-19', '2026-10-24', 'pasado'),
    evento(
      'Fin del registro de la Unidad 2',
      '2026-10-23',
      '2026-10-23',
      'pasado',
    ),
    evento(
      'Fin del registro de la Unidad 3',
      '2026-11-20',
      '2026-11-20',
      'pasado',
    ),
    evento('Evaluaciones finales', '2026-12-14', '2026-12-19', 'proximo'),
    evento(
      'Fin del registro de la Unidad 4',
      '2026-12-18',
      '2026-12-18',
      'proximo',
    ),
  ],
}
