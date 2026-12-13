import type { components } from '@/lib/api/schema'

// El plan de Alejandra en el seed (FECHA_DEMO 2026-12-03): plan 2023 → 2026, ciclos 1 a 4
// aprobados salvo ISEE304 e ISEE406 (habilitados), ciclo 5 cursando en 2026B.
export type PlanAcademico = components['schemas']['PlanAcademico']
export type CursoPlan = components['schemas']['CursoPlan']

export const URL_PLAN = 'http://localhost:8000/api/v1/estudiante/plan-academico'

// codigo|nombre|ciclo|créditos|T-P-L|estado|nota|periodo|requisitos|E (electivo)
const CURSOS_SEED = `ISEG101|Matemática Básica|1|4|3-2-0|aprobado|15|2024B||
ISEG102|Comunicación Oral y Escrita|1|3|2-2-0|aprobado|13|2024B||
ISEG103|Introducción a la Ingeniería de Sistemas|1|3|2-2-0|aprobado|14|2024B||
ISEG104|Química General|1|3|2-0-2|aprobado|12|2024B||
ISEG105|Metodología del Trabajo Universitario|1|2|1-2-0|aprobado|16|2024B||
ISEG106|Desarrollo Personal y Liderazgo|1|2|0-4-0|aprobado|17|2024B||
ISEG107|Fundamentos de Programación|1|4|3-0-2|aprobado|15|2024B||
ISEG201|Cálculo Diferencial|2|4|3-2-0|aprobado|14|2025A|ISEG101|
ISEG202|Física I|2|4|3-0-2|aprobado|12|2025A|ISEG101|
ISEG203|Álgebra Lineal|2|3|2-2-0|aprobado|13|2025A|ISEG101|
ISEG204|Programación Orientada a Objetos|2|4|3-0-2|aprobado|15|2025A|ISEG107|
ISEG205|Realidad Nacional|2|2|1-2-0|aprobado|16|2025A||
ISEG206|Dibujo de Ingeniería|2|3|2-0-2|aprobado|14|2025A||
ISEG207|Ecología y Desarrollo Sostenible|2|2|1-2-0|aprobado|18|2025A||
ISEE301|Cálculo Integral|3|4|3-2-0|aprobado|13|2025B|ISEG201|
ISEE302|Física II|3|4|3-0-2|aprobado|15|2025B|ISEG202|
ISEE303|Estructura de Datos|3|4|3-0-2|aprobado|14|2025B|ISEG204|
ISEE304|Matemática Discreta|3|3|2-2-0|habilitado|||ISEG203|
ISEE305|Base de Datos I|3|4|3-0-2|aprobado|16|2025B|ISEG204|
ISEE306|Teoría General de Sistemas|3|3|2-2-0|aprobado|13|2025B|ISEG103|
ISEE307|Estadística y Probabilidades|3|3|2-2-0|aprobado|15|2025B|ISEG201|
ISEE401|Ecuaciones Diferenciales|4|4|3-2-0|aprobado|14|2026A|ISEE301|
ISEE402|Base de Datos II|4|4|3-0-2|aprobado|16|2026A|ISEE305|
ISEE403|Programación Web I|4|4|3-0-2|aprobado|13|2026A|ISEE303|
ISEE404|Electrónica y Circuitos|4|3|2-0-2|aprobado|15|2026A|ISEE302|
ISEE405|Contabilidad y Finanzas|4|3|2-2-0|aprobado|17|2026A||
ISEE406|Análisis y Diseño de Sistemas|4|4|3-2-0|habilitado|||ISEE306|
ISEE407|Estadística Inferencial|4|3|2-2-0|aprobado|12|2026A|ISEE307|
ISEE501|Costos y Presupuesto|5|4|3-2-0|cursando||2026B|ISEE405|
ISEE502|Investigación de Operaciones|5|4|3-2-0|cursando||2026B|ISEE401,ISEE407|
ISEE503|Programación Web II|5|4|3-0-2|cursando||2026B|ISEE403|
ISEE504|Sistemas Digitales|5|4|3-2-0|cursando||2026B|ISEE404|
ISEE505|Base de Datos III|5|4|3-0-2|cursando||2026B|ISEE402|
ISEE601|Ingeniería de Software I|6|4|3-0-2|pendiente|||ISEE503|
ISEE602|Redes y Comunicaciones I|6|4|3-2-0|pendiente|||ISEE504|
ISEE603|Sistemas Operativos|6|4|3-0-2|pendiente|||ISEE504|
ISEE604|Inteligencia de Negocios|6|4|3-0-2|pendiente|||ISEE505|
ISEE605|Gestión de Proyectos de TI|6|3|2-2-0|pendiente|||ISEE501|
ISEE6E1|Desarrollo de Videojuegos|6|3|2-2-0|habilitado||||E
ISEE701|Inteligencia Artificial|7|4|3-0-2|pendiente|||ISEE601|
ISEE702|Ingeniería de Software II|7|4|3-0-2|pendiente|||ISEE601|
ISEE703|Redes y Comunicaciones II|7|4|3-0-2|pendiente|||ISEE602|
ISEE704|Seguridad de la Información|7|3|2-2-0|pendiente|||ISEE603|
ISEE705|Arquitectura Empresarial|7|3|2-2-0|pendiente|||ISEE604|
ISEE706|Simulación de Sistemas|7|4|3-0-2|pendiente|||ISEE502|
ISEE801|Auditoría de Sistemas|8|3|2-2-0|pendiente|||ISEE704|
ISEE802|Computación en la Nube|8|4|3-0-2|pendiente|||ISEE703|
ISEE803|Minería de Datos|8|4|3-0-2|pendiente|||ISEE701|
ISEE804|Calidad de Software|8|3|2-2-0|pendiente|||ISEE702|
ISEE805|Gestión de Servicios de TI|8|3|2-2-0|pendiente|||ISEE705|
ISEE806|Seminario de Tesis I|8|3|2-2-0|pendiente|||ISEE702|
ISEE8E1|Desarrollo de Aplicaciones Móviles|8|3|2-0-2|pendiente|||ISEE503|E
ISEE8E2|Internet de las Cosas|8|3|2-0-2|pendiente|||ISEE504|E
ISEE901|Seminario de Tesis II|9|3|2-2-0|pendiente|||ISEE806|
ISEE902|Planeamiento Estratégico de TI|9|3|2-2-0|pendiente|||ISEE805|
ISEE903|Sistemas Distribuidos|9|4|3-0-2|pendiente|||ISEE802|
ISEE904|Emprendimiento Tecnológico|9|3|2-2-0|habilitado||||
ISEE905|Ingeniería Económica|9|3|2-2-0|pendiente|||ISEE501|
ISEE906|Gobierno de TI|9|3|2-2-0|pendiente|||ISEE801|
ISEE9E1|Ciencia de Datos|9|3|2-0-2|pendiente|||ISEE803|E
ISEE9E2|Robótica|9|3|2-0-2|pendiente|||ISEE701|E
ISEE1001|Prácticas Preprofesionales|10|2|0-4-0|pendiente|||ISEE804|
ISEE1002|Taller de Tesis|10|4|3-2-0|pendiente|||ISEE901|
ISEE1003|Deontología y Legislación Informática|10|2|1-2-0|habilitado||||
ISEE1004|Gestión del Cambio Organizacional|10|3|2-2-0|pendiente|||ISEE902|
ISEE1005|Proyecto Integrador de Sistemas|10|4|3-0-2|pendiente|||ISEE903|`

// codigo|equivalente|nombre|créditos|tipo (vacío: sin equivalente)
const EQUIVALENCIAS_SEED = `ISEG101|MB-101|Matemática Básica|4|directa
ISEG102|CO-101|Comunicación Oral y Escrita|3|directa
ISEG103|IN-102|Introducción a la Ingeniería de Sistemas|3|directa
ISEG104|QU-103|Química General|3|directa
ISEG105|ME-104|Metodología del Trabajo Universitario|2|directa
ISEG106|DE-105|Desarrollo Personal y Liderazgo|2|directa
ISEG107|PR-101|Programación I|4|directa
ISEG201|CA-201|Cálculo Diferencial|4|directa
ISEG202|FI-202|Física I|4|directa
ISEG203|AL-203|Álgebra Lineal|3|directa
ISEG204|PR-201|Programación II|4|directa
ISEG205|RE-204|Realidad Nacional|2|directa
ISEG206||||
ISEG207|EC-205|Ecología y Desarrollo Sostenible|2|directa
ISEE301|CA-301|Cálculo Integral|4|directa
ISEE302|FI-302|Física II|4|directa
ISEE303|PR-301|Algoritmos y Estructuras de Datos|5|contenido
ISEE304|MA-303|Matemática Discreta|3|directa
ISEE305|BD-301|Bases de Datos|4|directa
ISEE306|TE-304|Teoría General de Sistemas|3|directa
ISEE307|ES-305|Estadística y Probabilidades|3|directa
ISEE401|EC-401|Ecuaciones Diferenciales|4|directa
ISEE402|BD-401|Bases de Datos Avanzadas|4|directa
ISEE403|PR-402|Programación Web I|4|directa
ISEE404|EL-301|Electrónica Digital|4|contenido
ISEE405|CO-403|Contabilidad y Finanzas|3|directa
ISEE406|AN-404|Análisis y Diseño de Sistemas|4|directa
ISEE407|ES-405|Estadística Inferencial|3|directa
ISEE501|CO-501|Costos y Presupuesto|4|directa
ISEE502|IN-502|Investigación de Operaciones|4|directa
ISEE503|PR-503|Programación Web II|4|directa
ISEE504|EL-301|Electrónica Digital|4|contenido
ISEE505|BA-504|Base de Datos III|4|directa
ISEE601|IS-501|Ingeniería de Software|5|directa
ISEE602|RE-601|Redes y Comunicaciones I|4|directa
ISEE603|SI-602|Sistemas Operativos|4|directa
ISEE604|IN-603|Inteligencia de Negocios|4|directa
ISEE605|GE-604|Gestión de Proyectos de TI|3|directa
ISEE6E1|DE-605|Desarrollo de Videojuegos|3|directa
ISEE701|IN-701|Inteligencia Artificial|4|directa
ISEE702|IN-702|Ingeniería de Software II|4|directa
ISEE703|RE-703|Redes y Comunicaciones II|4|directa
ISEE704|SE-704|Seguridad de la Información|3|directa
ISEE705|AR-705|Arquitectura Empresarial|3|directa
ISEE706|SI-706|Simulación de Sistemas|4|directa
ISEE801|AU-801|Auditoría de Sistemas|3|directa
ISEE802|CO-802|Computación en la Nube|4|directa
ISEE803|MI-803|Minería de Datos|4|directa
ISEE804|CA-804|Calidad de Software|3|directa
ISEE805|GE-805|Gestión de Servicios de TI|3|directa
ISEE806|SE-806|Seminario de Tesis I|3|directa
ISEE8E1|DE-807|Desarrollo de Aplicaciones Móviles|3|directa
ISEE8E2|IN-808|Internet de las Cosas|3|directa
ISEE901|SE-901|Seminario de Tesis II|3|directa
ISEE902|PL-902|Planeamiento Estratégico de TI|3|directa
ISEE903|SI-903|Sistemas Distribuidos|4|directa
ISEE904|EM-904|Emprendimiento Tecnológico|3|directa
ISEE905|IN-905|Ingeniería Económica|3|directa
ISEE906|GO-906|Gobierno de TI|3|directa
ISEE9E1|CI-907|Ciencia de Datos|3|directa
ISEE9E2|RO-908|Robótica|3|directa
ISEE1001|PR-1001|Prácticas Preprofesionales|2|directa
ISEE1002|TA-1002|Taller de Tesis|4|directa
ISEE1003|DE-1003|Deontología y Legislación Informática|2|directa
ISEE1004|GE-1004|Gestión del Cambio Organizacional|3|directa
ISEE1005|PR-1005|Proyecto Integrador de Sistemas|4|directa`

export const CURSOS: CursoPlan[] = CURSOS_SEED.split('\n').map((linea) => {
  const [
    codigo,
    nombre,
    ciclo,
    creditos,
    horas,
    estado,
    nota,
    periodo,
    reqs,
    ele,
  ] = linea.split('|')
  const [horas_teoria, horas_practica, horas_laboratorio] = horas
    .split('-')
    .map(Number)
  return {
    codigo,
    nombre,
    ciclo: Number(ciclo),
    creditos: Number(creditos),
    condicion: ele ? 'electivo' : 'obligatorio',
    horas_teoria,
    horas_practica,
    horas_laboratorio,
    estado: estado as CursoPlan['estado'],
    nota: nota ? Number(nota) : null,
    periodo: periodo || null,
    requisitos: reqs ? reqs.split(',') : [],
    correquisitos: [],
  }
})

const FILAS = EQUIVALENCIAS_SEED.split('\n').map((linea) => {
  const [codigo, equivalente, nombre, creditos, tipo] = linea.split('|')
  return {
    codigo,
    equivalente: equivalente
      ? { codigo: equivalente, nombre, creditos: Number(creditos) }
      : null,
    tipo: (tipo || null) as 'directa' | 'contenido' | null,
  }
})

export const PLAN: PlanAcademico = {
  estudiante: {
    codigo: '2415210318',
    ingreso: '2024B',
    sede: 'Callao',
    ciclo_actual: 5,
  },
  plan: {
    nombre: 'Plan de estudios 2023',
    resolucion: 'Res. N.º 012-2023-CU',
    vigente_desde: '2023A',
    estado: 'vigente',
  },
  planes: [
    {
      id: 1,
      nombre: 'Plan de estudios 2019',
      resolucion: 'Res. N.º 087-2019-CU',
      vigente_desde: '2019A',
      estado: 'cerrado',
      cursos: 66,
      propio: false,
    },
    {
      id: 2,
      nombre: 'Plan de estudios 2023',
      resolucion: 'Res. N.º 012-2023-CU',
      vigente_desde: '2023A',
      estado: 'vigente',
      cursos: 66,
      propio: true,
    },
    {
      id: 3,
      nombre: 'Plan de estudios 2026',
      resolucion: 'Res. N.º 041-2026-CU',
      vigente_desde: '2026A',
      estado: 'vigente',
      cursos: 64,
      propio: false,
    },
  ],
  resumen: {
    cursos_total: 61,
    cursos_aprobados: 26,
    creditos_total: 208,
    creditos_aprobados: 86,
    creditos_electivos_requeridos: 9,
    creditos_electivos_aprobados: 0,
    promedio_ponderado: 14.37,
  },
  ciclos: [
    {
      ciclo: 1,
      cursos: 7,
      creditos: 21,
      aprobados: 7,
      cursando: 0,
      por_llevar: 0,
    },
    {
      ciclo: 2,
      cursos: 7,
      creditos: 22,
      aprobados: 7,
      cursando: 0,
      por_llevar: 0,
    },
    {
      ciclo: 3,
      cursos: 7,
      creditos: 25,
      aprobados: 6,
      cursando: 0,
      por_llevar: 1,
    },
    {
      ciclo: 4,
      cursos: 7,
      creditos: 25,
      aprobados: 6,
      cursando: 0,
      por_llevar: 1,
    },
    {
      ciclo: 5,
      cursos: 5,
      creditos: 20,
      aprobados: 0,
      cursando: 5,
      por_llevar: 0,
    },
    {
      ciclo: 6,
      cursos: 6,
      creditos: 22,
      aprobados: 0,
      cursando: 0,
      por_llevar: 6,
    },
    {
      ciclo: 7,
      cursos: 6,
      creditos: 22,
      aprobados: 0,
      cursando: 0,
      por_llevar: 6,
    },
    {
      ciclo: 8,
      cursos: 8,
      creditos: 26,
      aprobados: 0,
      cursando: 0,
      por_llevar: 8,
    },
    {
      ciclo: 9,
      cursos: 8,
      creditos: 25,
      aprobados: 0,
      cursando: 0,
      por_llevar: 8,
    },
    {
      ciclo: 10,
      cursos: 5,
      creditos: 15,
      aprobados: 0,
      cursando: 0,
      por_llevar: 5,
    },
  ],
  cursos: CURSOS,
  equivalencias: { plan: 'Plan de estudios 2026', filas: FILAS },
}

export const URL_PLAN_2026 = 'http://localhost:8000/api/v1/estudiante/planes/3'

// Un recorte del plan 2026: dos cursos, sin estados.
export const PLAN_2026: components['schemas']['CursosDeUnPlan'] = {
  ciclos: [1, 2].map((ciclo) => ({
    ciclo,
    cursos: 1,
    creditos: 4,
    aprobados: 0,
    cursando: 0,
    por_llevar: 0,
  })),
  cursos: (
    [
      ['MB-101', 'Matemática Básica', 1, []],
      ['CA-201', 'Cálculo Diferencial', 2, ['MB-101']],
    ] as const
  ).map(([codigo, nombre, ciclo, requisitos]) => ({
    codigo,
    nombre,
    ciclo,
    creditos: 4,
    condicion: 'obligatorio',
    horas_teoria: 3,
    horas_practica: 2,
    horas_laboratorio: 0,
    requisitos: [...requisitos],
    correquisitos: [],
  })),
}
