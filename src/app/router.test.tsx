import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import {
  ASISTENCIA,
  URL_ASISTENCIA,
} from '@/features/asistencia/testing/asistencia'
import {
  CALIFICACIONES,
  URL_CALIFICACIONES,
} from '@/features/calificaciones/testing/calificaciones'
import { DEUDA } from '@/features/deudas-pagos/testing/deuda'
import {
  INICIO as INICIO_DOCENTE,
  URL_INICIO as URL_INICIO_DOCENTE,
} from '@/features/espacio-docente/testing/inicio'
import {
  INICIO,
  URL_INICIO,
} from '@/features/espacio-estudiante/testing/inicio'
import { SECCIONES as SECCIONES_HORARIO } from '@/features/horarios/testing/horario-docente'
import {
  MATERIAL,
  MATERIAL_ESTUDIANTE,
  URL_MATERIAL,
  URL_MATERIAL_ESTUDIANTE,
} from '@/features/material-clase/testing/material'
import {
  MATRICULA,
  URL_MATRICULA,
} from '@/features/matricula/testing/matricula'
import { MERITO, URL_MERITO } from '@/features/merito/testing/merito'
import {
  EN_CURSO,
  FINALIZADO,
  URL_CURSOS,
} from '@/features/mis-cursos/testing/cursos'
import {
  PLAN,
  PLAN_2026,
  URL_PLAN,
  URL_PLAN_2026,
} from '@/features/plan-academico/testing/plan'
import {
  DETALLE_AHORA,
  SESIONES,
  urlSesion,
  urlSesiones,
} from '@/features/registro-asistencia/testing/asistencia'
import { FORMULA, urlFormula } from '@/features/registro-notas/testing/formula'
import { NOTAS, urlNotas } from '@/features/registro-notas/testing/notas'
import {
  ALUMNOS,
  DOCENTE,
  URL_SECCIONES,
  urlAlumnos,
} from '@/features/secciones-alumnos/testing/secciones'
import { server } from '@/testing/server'
import { routeTree } from './routeTree.gen'

vi.mock('@clerk/react', () => ({
  useAuth: () => ({ userId: 'user_1' }),
  useClerk: () => ({ signOut: vi.fn() }),
}))

function crear(ruta: string, isSignedIn: boolean) {
  return createRouter({
    routeTree,
    context: { auth: { isSignedIn } },
    history: createMemoryHistory({ initialEntries: [ruta] }),
  })
}

async function destino(ruta: string, isSignedIn: boolean) {
  const router = crear(ruta, isSignedIn)
  await router.load()
  return router.state.location.pathname
}

it('sin sesión redirige a ingresar', async () => {
  expect(await destino('/', false)).toBe('/ingresar')
})

it('con sesión ingresar redirige al inicio', async () => {
  expect(await destino('/ingresar', true)).toBe('/')
})

it.each([false, true])(
  'verificar es pública (con sesión: %s): no redirige y no pinta la barra',
  async (isSignedIn) => {
    server.use(
      http.get('http://localhost:8000/api/v1/verificar/abc', () =>
        HttpResponse.json({ detail: 'No existe.' }, { status: 404 }),
      ),
    )
    const router = crear('/verificar/abc', isSignedIn)
    render(
      <QueryClientProvider client={new QueryClient()}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    )
    expect(
      await screen.findByRole('heading', { name: 'Documento no válido' }),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/verificar/abc')
    expect(screen.queryByRole('banner')).not.toBeInTheDocument()
  },
)

const yo = http.get('http://localhost:8000/api/v1/yo', () =>
  HttpResponse.json({
    persona_id: 1,
    nombres: 'Alejandra',
    apellido_paterno: 'Quispe',
    apellido_materno: 'Rojas',
    correo: 'alejandra.quispe@unac.edu.pe',
    roles: ['estudiante'],
  }),
)

const inicio = http.get(URL_INICIO, () => HttpResponse.json(INICIO))

// La barra pregunta la deuda del estudiante en toda pantalla; cada prueba puede
// cambiar la respuesta con su propio `server.use`.
beforeEach(() => {
  server.use(
    http.get('http://localhost:8000/api/v1/estudiante/deuda', () =>
      HttpResponse.json({ deuda_pendiente: true }),
    ),
  )
})

function pintar(ruta: string) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={crear(ruta, true)} />
    </QueryClientProvider>,
  )
}

it('pantalla dentro de la barra', async () => {
  server.use(yo, inicio)
  pintar('/')
  const titulo = await screen.findByRole('heading', {
    level: 1,
    name: 'Espacio de trabajo',
  })
  expect(screen.getByRole('banner')).toBeInTheDocument()
  expect(screen.getByRole('main')).toContainElement(titulo)
})

it('inicio por rol: el estudiante ve su portada con los datos del back', async () => {
  server.use(yo, inicio)
  pintar('/')
  await screen.findByRole('region', { name: 'Mis clases de hoy' })
  for (const bloque of [
    'Mis clases de hoy',
    'Mi matrícula 2026B',
    'Anuncios académicos',
    'Accesos directos',
    'Mi último trámite',
  ])
    expect(screen.getByRole('region', { name: bloque })).toBeInTheDocument()
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  expect(screen.getByText('Ahora · termina a las 13:00')).toBeInTheDocument()
  expect(
    screen.getByRole('link', { name: 'Ver programación horaria' }),
  ).toHaveAttribute('href', '/horario')
})

it('inicio por rol: si falla el endpoint, avisa y deja reintentar', async () => {
  server.use(
    yo,
    http.get(URL_INICIO, () => HttpResponse.json({}, { status: 500 })),
  )
  pintar('/')
  expect(
    await screen.findByText('No se pudo cargar tu espacio de trabajo.'),
  ).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
})

const docente = http.get('http://localhost:8000/api/v1/yo', () =>
  HttpResponse.json({
    persona_id: 2,
    nombres: 'Mario',
    apellido_paterno: 'Villanueva',
    apellido_materno: 'Salas',
    correo: 'mario.villanueva@unac.edu.pe',
    roles: ['docente'],
  }),
)

it('inicio por rol: el docente ve su portada y no pide el endpoint del estudiante', async () => {
  const pedido = vi.fn()
  server.use(
    docente,
    http.get(URL_INICIO_DOCENTE, () => HttpResponse.json(INICIO_DOCENTE)),
    http.get(URL_INICIO, () => {
      pedido()
      return HttpResponse.json(INICIO)
    }),
  )
  pintar('/')
  await screen.findByRole('region', { name: 'Tu clase de ahora' })
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  for (const bloque of [
    'Tu clase de ahora',
    'Anuncios académicos',
    'Mis secciones · 2026B',
    'Notas de la Unidad 4',
    'Mis clases de hoy',
    'Calendario académico',
  ])
    expect(screen.getByRole('region', { name: bloque })).toBeInTheDocument()
  // Los tres accesos de cada sección ya tienen pantalla.
  const secciones = within(
    screen.getByRole('region', { name: 'Mis secciones · 2026B' }),
  )
  const material = secciones.getAllByRole('link', { name: /^Material de / })
  expect(material).toHaveLength(INICIO_DOCENTE.secciones.length)
  expect(material[0]).toHaveAttribute('href', '/material-clase')
  expect(
    secciones.getAllByRole('link', { name: /^Notas de / })[0],
  ).toHaveAttribute('href', '/notas')
  expect(
    secciones.getAllByRole('link', { name: /^Asistencia de / })[0],
  ).toHaveAttribute('href', '/asistencia')
  expect(pedido).not.toHaveBeenCalled()
})

it('inicio por rol: el estudiante no pide el endpoint del docente', async () => {
  const pedido = vi.fn()
  server.use(
    yo,
    inicio,
    http.get(URL_INICIO_DOCENTE, () => {
      pedido()
      return HttpResponse.json(INICIO_DOCENTE)
    }),
  )
  pintar('/')
  await screen.findByRole('region', { name: 'Mi último trámite' })
  expect(pedido).not.toHaveBeenCalled()
})

it('matrícula sin periodo (404) muestra que no hay matrícula abierta', async () => {
  server.use(
    yo,
    http.get('http://localhost:8000/api/v1/matricula', () =>
      HttpResponse.json(
        { detail: 'No hay un periodo de matrícula.' },
        { status: 404 },
      ),
    ),
  )
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={crear('/matricula', true)} />
    </QueryClientProvider>,
  )
  expect(
    await screen.findByText('No hay matrícula abierta.'),
  ).toBeInTheDocument()
})

const URL_CONSTANCIA = `${URL_MATRICULA}/2027A/constancia`
const matriculaCon = (estado: 'borrador' | 'completado') =>
  http.get(URL_MATRICULA, () => HttpResponse.json({ ...MATRICULA, estado }))

afterEach(() => vi.restoreAllMocks())

it('matrícula: «Imprimir constancia» solo con la matrícula completada y abre el visor', async () => {
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x')
  server.use(
    yo,
    matriculaCon('borrador'),
    http.get(
      URL_CONSTANCIA,
      () =>
        new HttpResponse(new Blob(['%PDF-1.7']), {
          headers: { 'Content-Type': 'application/pdf' },
        }),
    ),
  )
  const { unmount } = render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={crear('/matricula', true)} />
    </QueryClientProvider>,
  )
  await screen.findAllByText(/Matrícula · 2027A/)
  expect(screen.queryByText('Imprimir constancia')).not.toBeInTheDocument()
  unmount()

  server.use(matriculaCon('completado'))
  pintar('/matricula')
  // Banda (escritorio) y franja del celular: dos botones, uno se oculta por CSS.
  const botones = await screen.findAllByRole('button', {
    name: 'Imprimir constancia',
  })
  expect(botones).toHaveLength(2)
  expect(
    botones.every((b) => b.closest('.bg-marino') !== null),
    'el botón va dentro de la franja marino',
  ).toBe(true)
  fireEvent.click(botones[0])
  expect(
    await screen.findByRole('heading', {
      name: 'Constancia_Matricula_2027A_52-1068204.pdf',
    }),
  ).toBeVisible()
})

it('matrícula: si la constancia da 404 avisa y el botón sigue activo', async () => {
  server.use(
    yo,
    matriculaCon('completado'),
    http.get(URL_CONSTANCIA, () =>
      HttpResponse.json({ detail: 'Sin matrícula.' }, { status: 404 }),
    ),
  )
  pintar('/matricula')
  const [boton] = await screen.findAllByRole('button', {
    name: 'Imprimir constancia',
  })
  fireEvent.click(boton)
  expect(
    await screen.findByText(
      'No se pudo abrir la constancia. Inténtalo de nuevo.',
    ),
  ).toBeInTheDocument()
  expect(boton).toHaveAttribute('aria-disabled', 'false')
})

it('matrícula completada: una sola región de avisos y el error de la constancia cae en ella', async () => {
  server.use(
    yo,
    matriculaCon('completado'),
    http.get(URL_CONSTANCIA, () =>
      HttpResponse.json({ detail: 'Sin matrícula.' }, { status: 404 }),
    ),
  )
  pintar('/matricula')
  fireEvent.click(
    (await screen.findAllByRole('button', { name: 'Imprimir constancia' }))[0],
  )
  const aviso = await screen.findByText(
    'No se pudo abrir la constancia. Inténtalo de nuevo.',
  )
  const regiones = screen.getAllByRole('region', { name: 'Avisos' })
  expect(regiones).toHaveLength(1)
  expect(regiones[0]).toContainElement(aviso)
})

it('cursos sin sesión redirige a ingresar', async () => {
  expect(await destino('/cursos', false)).toBe('/ingresar')
})

it('cursos: abre el periodo en curso dentro de la barra, con su pestaña activa', async () => {
  server.use(
    yo,
    http.get(URL_CURSOS, () =>
      HttpResponse.json({ periodos: [EN_CURSO, FINALIZADO] }),
    ),
  )
  pintar('/cursos')
  expect(
    await screen.findByRole('heading', { name: 'Mis Cursos · 2026B' }),
  ).toBeInTheDocument()
  const pestanas = screen.getByRole('navigation', { name: 'Ventanas abiertas' })
  expect(
    within(pestanas).getByRole('link', { name: 'Mis Cursos' }),
  ).toHaveAttribute('aria-current', 'page')
  // El botón de la banda.
  expect(
    screen
      .getAllByRole('link', { name: 'Sílabo y material' })
      .map((a) => a.getAttribute('href')),
  ).toContain('/material')

  fireEvent.change(screen.getByRole('combobox', { name: 'Periodo' }), {
    target: { value: '2026A' },
  })
  expect(
    screen.getByRole('heading', { name: 'Mis Cursos · 2026A' }),
  ).toBeInTheDocument()
})

it('cursos: sin periodo en curso abre el más reciente', async () => {
  const anterior = { ...FINALIZADO, codigo: '2025B' }
  server.use(
    yo,
    http.get(URL_CURSOS, () =>
      HttpResponse.json({ periodos: [FINALIZADO, anterior] }),
    ),
  )
  pintar('/cursos')
  expect(
    await screen.findByRole('heading', { name: 'Mis Cursos · 2026A' }),
  ).toBeInTheDocument()
  expect(screen.getByRole('combobox', { name: 'Periodo' })).toHaveValue('2026A')
})

it('cursos: si falla avisa y, al reintentar sin matrículas, dice que no hay cursos', async () => {
  server.use(
    yo,
    http.get(URL_CURSOS, () => HttpResponse.json({}, { status: 500 })),
  )
  pintar('/cursos')
  expect(
    await screen.findByText('No se pudieron cargar tus cursos.'),
  ).toBeInTheDocument()

  server.use(http.get(URL_CURSOS, () => HttpResponse.json({ periodos: [] })))
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(
    await screen.findByText('Aún no tienes cursos matriculados.'),
  ).toBeInTheDocument()
})

it('merito sin sesión redirige a ingresar', async () => {
  expect(await destino('/merito', false)).toBe('/ingresar')
})

it('merito: abre en el periodo más reciente con puesto, con el acumulado y su pestaña activa', async () => {
  server.use(
    yo,
    http.get(URL_MERITO, () => HttpResponse.json(MERITO)),
  )
  pintar('/merito')
  expect(
    await screen.findByRole('heading', {
      level: 1,
      name: 'Orden de Mérito · Ingeniería de Sistemas',
    }),
  ).toBeInTheDocument()
  // 2026B está en curso: abre en 2026A, que tiene puesto.
  expect(
    screen.getByRole('heading', { name: 'Reconocimiento · 2026A' }),
  ).toBeInTheDocument()
  expect(screen.getAllByText('14.28').length).toBeGreaterThan(0)
  const pestanas = screen.getByRole('navigation', { name: 'Ventanas abiertas' })
  expect(
    within(pestanas).getByRole('link', { name: 'Orden de Mérito' }),
  ).toHaveAttribute('aria-current', 'page')

  fireEvent.click(screen.getByRole('button', { name: /^2026B/ }))
  expect(
    screen.getByRole('heading', { name: 'Orden de mérito · 2026B' }),
  ).toBeInTheDocument()
})

it('merito: los botones del reconocimiento solo salen en el podio y abren el PDF', async () => {
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x')
  server.use(
    yo,
    http.get(URL_MERITO, () => HttpResponse.json(MERITO)),
    http.get(
      `${URL_MERITO}/2026A/reconocimiento`,
      () =>
        new HttpResponse(new Blob(['%PDF-1.7']), {
          headers: { 'Content-Type': 'application/pdf' },
        }),
    ),
  )
  pintar('/merito')
  await screen.findByRole('heading', { name: 'Reconocimiento · 2026A' })
  // El nodo `acciones` se pinta dos veces (escritorio y celular); «Imprimir» solo en escritorio.
  expect(screen.getAllByRole('button', { name: 'Descargar PDF' })).toHaveLength(
    2,
  )
  fireEvent.click(screen.getAllByRole('button', { name: 'Imprimir' })[0])
  expect(
    await screen.findByRole('heading', { name: 'Reconocimiento_2026A.pdf' }),
  ).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

  const sinBotones = () => {
    expect(
      screen.queryByRole('button', { name: 'Descargar PDF' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Imprimir' }),
    ).not.toBeInTheDocument()
  }
  fireEvent.click(screen.getByRole('button', { name: /^2026B/ }))
  sinBotones() // en curso
  fireEvent.click(screen.getByRole('button', { name: 'Año anterior' }))
  fireEvent.click(screen.getByRole('button', { name: /^2025B/ }))
  sinBotones() // 19.º: fuera del podio
  fireEvent.click(screen.getByRole('button', { name: /^2025A/ }))
  expect(screen.getAllByRole('button', { name: 'Descargar PDF' })).toHaveLength(
    2,
  )
})

it('merito: si falla avisa y, al reintentar sin periodos, lo dice', async () => {
  server.use(
    yo,
    http.get(URL_MERITO, () => HttpResponse.json({}, { status: 500 })),
  )
  pintar('/merito')
  expect(
    await screen.findByText('No se pudo cargar tu orden de mérito.'),
  ).toBeInTheDocument()

  server.use(
    http.get(URL_MERITO, () =>
      HttpResponse.json({ promedio_acumulado: null, periodos: [] }),
    ),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(
    await screen.findByText('Aún no tienes periodos registrados.'),
  ).toBeInTheDocument()
})

const cursos = (...periodos: (typeof EN_CURSO)[]) =>
  http.get(URL_CURSOS, () => HttpResponse.json({ periodos }))

it('horario sin sesión redirige a ingresar', async () => {
  expect(await destino('/horario', false)).toBe('/ingresar')
})

it('horario: la semana del periodo en curso, con su pestaña activa e «Imprimir»', async () => {
  const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {})
  server.use(yo, inicio, cursos(EN_CURSO, FINALIZADO))
  pintar('/horario')
  expect(
    await screen.findByRole('heading', {
      level: 1,
      name: 'Programación Horaria · 2026B',
    }),
  ).toBeInTheDocument()
  expect(
    screen.getByRole('region', { name: 'Horario de la semana' }),
  ).toHaveTextContent('Semana del 30 de noviembre al 5 de diciembre de 2026')
  const pestanas = screen.getByRole('navigation', { name: 'Ventanas abiertas' })
  expect(
    within(pestanas).getByRole('link', { name: 'Programación Horaria' }),
  ).toHaveAttribute('aria-current', 'page')

  fireEvent.click(screen.getByRole('button', { name: 'Imprimir' }))
  expect(imprimir).toHaveBeenCalledOnce()
})

it('horario: si falla avisa y, al reintentar sin periodo en curso, dice que no hay clases', async () => {
  server.use(
    yo,
    inicio,
    http.get(URL_CURSOS, () => HttpResponse.json({}, { status: 500 })),
  )
  pintar('/horario')
  expect(
    await screen.findByText('No se pudo cargar tu horario.'),
  ).toBeInTheDocument()

  server.use(cursos(FINALIZADO))
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(
    await screen.findByText('No tienes clases en este periodo.'),
  ).toBeInTheDocument()
})

const URL_EXCEL = 'http://localhost:8000/api/v1/estudiante/horario/excel'

it('horario: «Exportar a Excel» descarga el archivo del periodo y, si falla, avisa', async () => {
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:x')
  const liberar = vi.spyOn(URL, 'revokeObjectURL')
  const bajados: string[] = []
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    bajados.push(this.download)
  })
  server.use(
    yo,
    inicio,
    cursos(EN_CURSO),
    http.get(URL_EXCEL, () => new HttpResponse(new Blob(['PK']))),
  )
  pintar('/horario')
  const boton = await screen.findByRole('button', { name: 'Exportar a Excel' })
  fireEvent.click(boton)
  await waitFor(() => expect(bajados).toEqual(['Horario_2026B.xlsx']))
  expect(liberar).toHaveBeenCalledWith('blob:x')

  server.use(
    http.get(URL_EXCEL, () =>
      HttpResponse.json(
        { detail: 'No tienes clases en este periodo.' },
        { status: 404 },
      ),
    ),
  )
  fireEvent.click(boton)
  expect(
    await screen.findByText('No se pudo descargar el horario.'),
  ).toBeInTheDocument()
  expect(boton).toHaveAttribute('aria-disabled', 'false')
})

const materialEstudiante = http.get(URL_MATERIAL_ESTUDIANTE, () =>
  HttpResponse.json(MATERIAL_ESTUDIANTE),
)
const curso = (nombre: string) =>
  screen.findByRole('heading', { level: 2, name: nombre })

it('material sin sesión redirige a ingresar', async () => {
  expect(await destino('/material', false)).toBe('/ingresar')
})

it('material: abre el primer curso con su pestaña activa; elegir otro cambia la URL sin sumar historial', async () => {
  server.use(yo, materialEstudiante)
  const router = crear('/material', true)
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  expect(await curso('ISEE503 · Programación Web II')).toBeInTheDocument()
  const pestanas = screen.getByRole('navigation', { name: 'Ventanas abiertas' })
  expect(
    within(pestanas).getByRole('link', { name: 'Sílabo y material' }),
  ).toHaveAttribute('aria-current', 'page')
  const cursos = screen.getByRole('group', { name: 'Curso' })
  expect(
    within(cursos).getByRole('button', { name: /Programación Web II/ }),
  ).toHaveTextContent('ISEE503 · 02SProgramación Web IIIng. Rosa Huamaní')
  const entradas = router.history.length

  fireEvent.click(
    within(cursos).getByRole('button', { name: /Base de Datos II/ }),
  )
  expect(await curso('ISEE504 · Base de Datos II')).toBeInTheDocument()
  expect(router.state.location.search).toEqual({ curso: 'ISEE504' })
  expect(router.history.length).toBe(entradas)
})

it.each([
  ['ISEE504', 'ISEE504 · Base de Datos II'],
  ['NADA999', 'ISEE503 · Programación Web II'],
])('material: ?curso=%s abre «%s»', async (codigo, titulo) => {
  server.use(yo, materialEstudiante)
  pintar(`/material?curso=${codigo}`)
  expect(await curso(titulo)).toBeInTheDocument()
})

it('material: si falla avisa y, al reintentar sin cursos, lo dice', async () => {
  server.use(
    yo,
    http.get(URL_MATERIAL_ESTUDIANTE, () =>
      HttpResponse.json({}, { status: 500 }),
    ),
  )
  pintar('/material')
  expect(
    await screen.findByText('No se pudo cargar el material.'),
  ).toBeInTheDocument()

  server.use(
    http.get(URL_MATERIAL_ESTUDIANTE, () =>
      HttpResponse.json({ ...MATERIAL_ESTUDIANTE, secciones: [] }),
    ),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(
    await screen.findByText('No tienes cursos matriculados en este periodo.'),
  ).toBeInTheDocument()
})

const URL_SECCION = 'http://localhost:8000/api/v1/secciones/10'

it('material de clase sin sesión redirige a ingresar', async () => {
  expect(await destino('/material-clase', false)).toBe('/ingresar')
})

it('material de clase: abre la primera sección con su pestaña activa y deja cambiarla', async () => {
  server.use(
    docente,
    http.get(URL_MATERIAL, () => HttpResponse.json(MATERIAL)),
  )
  pintar('/material-clase')
  expect(
    await screen.findByRole('heading', {
      level: 2,
      name: 'ISEE503 · Programación Web II',
    }),
  ).toBeInTheDocument()
  const pestanas = screen.getByRole('navigation', { name: 'Ventanas abiertas' })
  expect(
    within(pestanas).getByRole('link', { name: 'Material de clase' }),
  ).toHaveAttribute('aria-current', 'page')

  fireEvent.click(
    within(screen.getByRole('group', { name: 'Sección' })).getByRole('button', {
      name: /Base de Datos II/,
    }),
  )
  expect(
    screen.getByRole('heading', {
      level: 2,
      name: 'ISEE504 · Base de Datos II',
    }),
  ).toBeInTheDocument()
})

it('material de clase: si falla avisa y, al reintentar sin secciones, lo dice', async () => {
  server.use(
    docente,
    http.get(URL_MATERIAL, () => HttpResponse.json({}, { status: 403 })),
  )
  pintar('/material-clase')
  expect(
    await screen.findByText('No se pudo cargar el material.'),
  ).toBeInTheDocument()

  server.use(
    http.get(URL_MATERIAL, () =>
      HttpResponse.json({ ...MATERIAL, secciones: [] }),
    ),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(
    await screen.findByText('No tienes secciones en este periodo.'),
  ).toBeInTheDocument()
})

it('material de clase: si falla la relectura, la página sigue y sale el aviso', async () => {
  server.use(
    docente,
    http.get(URL_MATERIAL, () => HttpResponse.json(MATERIAL)),
  )
  pintar('/material-clase')
  const [agregar] = await screen.findAllByRole('button', {
    name: 'Agregar material',
  })
  fireEvent.click(agregar)
  const form = within(screen.getByRole('form'))
  fireEvent.click(form.getByRole('radio', { name: 'Enlace' }))
  fireEvent.change(form.getByLabelText('Título'), {
    target: { value: 'Clase 2' },
  })
  fireEvent.change(form.getByLabelText('Dirección del enlace'), {
    target: { value: 'https://react.dev/learn' },
  })

  // Sin red: fallan el envío y la lectura que viene después.
  server.use(
    http.post(`${URL_SECCION}/material/enlaces`, () => HttpResponse.error()),
    http.get(URL_MATERIAL, () => HttpResponse.error()),
  )
  fireEvent.click(form.getByRole('button', { name: 'Publicar' }))

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'No se pudo conectar con la API.',
  )
  expect(screen.getByRole('form')).toBeInTheDocument()
})

const secciones = http.get(URL_SECCIONES, () => HttpResponse.json(DOCENTE))
// La sección 3 (ISEE302) abre primero; la 1 y la 2 tienen otra lista.
const alumnos = (id: number, nombre: string) =>
  http.get(urlAlumnos(id), () =>
    HttpResponse.json({
      ...ALUMNOS,
      alumnos: [{ ...ALUMNOS.alumnos[2], nombre }],
    }),
  )

it('secciones sin sesión redirige a ingresar', async () => {
  expect(await destino('/secciones', false)).toBe('/ingresar')
})

it('secciones: abre la primera sección dentro de la barra, con su pestaña activa, y al elegir otra pide su lista', async () => {
  server.use(
    docente,
    secciones,
    alumnos(3, 'Rojas Inga, Fabricio'),
    alumnos(1, 'Zapata Yauri, Camila'),
  )
  pintar('/secciones')
  expect(
    await screen.findByRole('heading', {
      level: 1,
      name: 'Secciones y alumnos · 2026B',
    }),
  ).toBeInTheDocument()
  expect(screen.getByText('3 secciones · 58 alumnos')).toBeInTheDocument()
  const pestanas = screen.getByRole('navigation', { name: 'Ventanas abiertas' })
  expect(
    within(pestanas).getByRole('link', { name: 'Secciones y alumnos' }),
  ).toHaveAttribute('aria-current', 'page')
  expect(
    await screen.findByRole('heading', {
      name: 'Lista de alumnos · ISEE302 Física II 03S',
    }),
  ).toBeInTheDocument()
  // Tabla y tarjetas están las dos en el DOM: el nombre sale dos veces.
  expect(await screen.findAllByText('Rojas Inga, Fabricio')).toHaveLength(2)

  fireEvent.click(screen.getByRole('button', { name: /01S/ }))
  expect(await screen.findAllByText('Zapata Yauri, Camila')).toHaveLength(2)
  expect(screen.queryAllByText('Rojas Inga, Fabricio')).toHaveLength(0)
  expect(
    screen.getByRole('heading', {
      name: 'Lista de alumnos · ISEE504 Sistemas Digitales 01S',
    }),
  ).toBeInTheDocument()
})

it('secciones: si falla la lista avisa y, al reintentar, la muestra', async () => {
  server.use(
    docente,
    secciones,
    http.get(urlAlumnos(3), () =>
      HttpResponse.json({ detail: 'x' }, { status: 403 }),
    ),
  )
  pintar('/secciones')
  expect(
    await screen.findByText('No se pudo cargar la lista de alumnos.'),
  ).toBeInTheDocument()

  server.use(alumnos(3, 'Rojas Inga, Fabricio'))
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  // Tabla y tarjetas están las dos en el DOM: el nombre sale dos veces.
  expect(await screen.findAllByText('Rojas Inga, Fabricio')).toHaveLength(2)
})

it('secciones: si fallan avisa y, al reintentar sin secciones, dice que no hay', async () => {
  server.use(
    docente,
    http.get(URL_SECCIONES, () => HttpResponse.json({}, { status: 403 })),
  )
  pintar('/secciones')
  expect(
    await screen.findByText('No se pudieron cargar tus secciones.'),
  ).toBeInTheDocument()

  server.use(
    http.get(URL_SECCIONES, () =>
      HttpResponse.json({ periodo: null, secciones: [] }),
    ),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(
    await screen.findByText('No tienes secciones en este periodo.'),
  ).toBeInTheDocument()
})

const inicioDocente = http.get(URL_INICIO_DOCENTE, () =>
  HttpResponse.json({ ...INICIO_DOCENTE, secciones: SECCIONES_HORARIO }),
)

it('horario del docente: su semana y los alumnos, con su pestaña activa y sin pedir lo del estudiante', async () => {
  const pedido = vi.fn()
  server.use(
    docente,
    inicioDocente,
    secciones,
    http.get(URL_CURSOS, () => {
      pedido()
      return HttpResponse.json({ periodos: [EN_CURSO] })
    }),
    http.get(URL_INICIO, () => {
      pedido()
      return HttpResponse.json(INICIO)
    }),
  )
  pintar('/horario')
  expect(
    await screen.findByRole('heading', {
      level: 1,
      name: 'Programación Horaria · 2026B',
    }),
  ).toBeInTheDocument()
  expect(
    await screen.findByText('3 secciones · 58 alumnos'),
  ).toBeInTheDocument()
  expect(
    screen.getByRole('region', { name: 'Horario de la semana' }),
  ).toHaveTextContent('Semana del 30 de noviembre al 5 de diciembre de 2026')
  const pestanas = screen.getByRole('navigation', { name: 'Ventanas abiertas' })
  expect(
    within(pestanas).getByRole('link', { name: 'Programación Horaria' }),
  ).toHaveAttribute('aria-current', 'page')

  // Abre en la clase de ahora (02S) y sus accesos llevan a esa sección.
  const panel = screen.getByRole('complementary', {
    name: 'Detalle de la clase',
  })
  expect(panel).toHaveTextContent('Alumnos de la sección22')
  expect(
    within(panel).getByRole('link', { name: 'Registro de Notas' }),
  ).toHaveAttribute('href', '/notas?seccion=2')
  expect(
    within(panel).getByRole('link', { name: 'Material de clase' }),
  ).toHaveAttribute('href', '/material-clase?seccion=2')
  expect(
    within(panel).getByRole('link', { name: 'Tomar asistencia' }),
  ).toHaveAttribute('href', '/asistencia?seccion=2')
  expect(pedido).not.toHaveBeenCalled()
})

it('horario del docente: si falla el conteo de alumnos, el horario sale igual con «—»', async () => {
  server.use(
    docente,
    inicioDocente,
    http.get(URL_SECCIONES, () => HttpResponse.json({}, { status: 500 })),
  )
  pintar('/horario')
  expect(await screen.findByText('3 secciones')).toBeInTheDocument()
  expect(
    screen.getByRole('complementary', { name: 'Detalle de la clase' }),
  ).toHaveTextContent('Alumnos de la sección—')
})

it('horario del docente: con una sola sección dice «1 sección»', async () => {
  server.use(
    docente,
    http.get(URL_INICIO_DOCENTE, () =>
      HttpResponse.json({
        ...INICIO_DOCENTE,
        secciones: SECCIONES_HORARIO.slice(0, 1),
      }),
    ),
    secciones,
  )
  pintar('/horario')
  expect(await screen.findByText(/^1 sección · /)).toBeInTheDocument()
})

it('horario del docente: si falla avisa y, al reintentar sin clases, dice que no hay', async () => {
  server.use(
    docente,
    secciones,
    http.get(URL_INICIO_DOCENTE, () => HttpResponse.json({}, { status: 500 })),
  )
  pintar('/horario')
  expect(
    await screen.findByText('No se pudo cargar tu horario.'),
  ).toBeInTheDocument()

  server.use(
    http.get(URL_INICIO_DOCENTE, () =>
      HttpResponse.json({ ...INICIO_DOCENTE, secciones: [] }),
    ),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(
    await screen.findByText('No tienes clases en este periodo.'),
  ).toBeInTheDocument()
})

it('horario del estudiante: no pide los endpoints del docente', async () => {
  const pedido = vi.fn()
  server.use(
    yo,
    inicio,
    cursos(EN_CURSO),
    http.get(URL_INICIO_DOCENTE, () => {
      pedido()
      return HttpResponse.json(INICIO_DOCENTE)
    }),
    http.get(URL_SECCIONES, () => {
      pedido()
      return HttpResponse.json(DOCENTE)
    }),
  )
  pintar('/horario')
  await screen.findByRole('region', { name: 'Horario de la semana' })
  expect(pedido).not.toHaveBeenCalled()
})

// Con `?seccion=` la ventana sigue siendo la actual: en su pestaña y en el menú.
function esActual(ventana: string) {
  const pestanas = screen.getByRole('navigation', { name: 'Ventanas abiertas' })
  expect(within(pestanas).getByRole('link', { name: ventana })).toHaveAttribute(
    'aria-current',
    'page',
  )
  fireEvent.click(screen.getByRole('button', { name: 'Aplicación' }))
  const menu = screen.getByRole('dialog', { name: 'Menú Aplicación' })
  expect(within(menu).getByRole('link', { name: ventana })).toHaveAttribute(
    'aria-current',
    'page',
  )
}

const pulsada = (nombre: RegExp) =>
  within(screen.getByRole('group', { name: 'Sección' })).getByRole('button', {
    name: nombre,
  })

it('notas: «?seccion=» abre esa sección y, si es ajena, la primera', async () => {
  server.use(
    docente,
    secciones,
    http.get(urlNotas(2), () => HttpResponse.json(NOTAS)),
    http.get(urlNotas(3), () => HttpResponse.json(NOTAS)),
    http.get(urlFormula(2), () => HttpResponse.json(FORMULA)),
    http.get(urlFormula(3), () => HttpResponse.json(FORMULA)),
  )
  pintar('/notas?seccion=2')
  await screen.findByRole('group', { name: 'Sección' })
  expect(pulsada(/02S/)).toHaveAttribute('aria-pressed', 'true')
  esActual('Registro de Notas')
  cleanup()

  pintar('/notas?seccion=99')
  await screen.findByRole('group', { name: 'Sección' })
  expect(pulsada(/03S/)).toHaveAttribute('aria-pressed', 'true')
})

it('material de clase: «?seccion=» abre esa sección y, si es ajena, la primera', async () => {
  server.use(
    docente,
    http.get(URL_MATERIAL, () => HttpResponse.json(MATERIAL)),
  )
  pintar('/material-clase?seccion=11')
  expect(
    await screen.findByRole('heading', {
      level: 2,
      name: 'ISEE504 · Base de Datos II',
    }),
  ).toBeInTheDocument()
  esActual('Material de clase')
  cleanup()

  pintar('/material-clase?seccion=abc')
  expect(
    await screen.findByRole('heading', {
      level: 2,
      name: 'ISEE503 · Programación Web II',
    }),
  ).toBeInTheDocument()
})

const sesiones = [2, 3].flatMap((id) => [
  http.get(urlSesiones(id), () => HttpResponse.json({ sesiones: SESIONES })),
  http.get(urlSesion(id, 1, 14), () => HttpResponse.json(DETALLE_AHORA)),
])

it('asistencia sin sesión redirige a ingresar', async () => {
  expect(await destino('/asistencia', false)).toBe('/ingresar')
})

it('asistencia: con su pestaña activa; «?seccion=» abre esa sección y, si es ajena, la primera', async () => {
  server.use(docente, secciones, ...sesiones)
  pintar('/asistencia')
  await screen.findByRole('table')
  const pestanas = screen.getByRole('navigation', { name: 'Ventanas abiertas' })
  expect(
    within(pestanas).getByRole('link', { name: 'Registro de Asistencia' }),
  ).toHaveAttribute('aria-current', 'page')
  cleanup()

  pintar('/asistencia?seccion=2')
  await screen.findByRole('table')
  expect(pulsada(/02S/)).toHaveAttribute('aria-pressed', 'true')
  esActual('Registro de Asistencia')
  cleanup()

  pintar('/asistencia?seccion=99')
  await screen.findByRole('table')
  expect(pulsada(/03S/)).toHaveAttribute('aria-pressed', 'true')
})

const asistenciaEstudiante = http.get(URL_ASISTENCIA, () =>
  HttpResponse.json(ASISTENCIA),
)
const cursoDe = (nombre: RegExp | string) =>
  screen.findByRole('heading', { level: 2, name: nombre })

it('asistencia del estudiante: abre el primer curso con su pestaña activa; elegir otro cambia la URL sin sumar historial', async () => {
  server.use(yo, asistenciaEstudiante)
  const router = crear('/asistencia', true)
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  expect(
    await cursoDe('Asistencia por semana · ISEE503 Programación Web II'),
  ).toBeInTheDocument()
  esActual('Registro de Asistencia')
  const entradas = router.history.length

  const resumen = screen.getByRole('region', {
    name: 'Mis secciones · semana 14 de 16',
  })
  fireEvent.click(within(resumen).getByRole('button', { name: /ISEE504/ }))
  expect(
    await cursoDe('Asistencia por semana · ISEE504 Sistemas Digitales'),
  ).toBeInTheDocument()
  expect(router.state.location.search).toEqual({ curso: 'ISEE504' })
  expect(router.history.length).toBe(entradas)
})

it.each([
  ['ISEE504', 'ISEE504 Sistemas Digitales'],
  ['NADA999', 'ISEE503 Programación Web II'],
])('asistencia del estudiante: ?curso=%s abre «%s»', async (codigo, titulo) => {
  server.use(yo, asistenciaEstudiante)
  pintar(`/asistencia?curso=${codigo}`)
  expect(await cursoDe(`Asistencia por semana · ${titulo}`)).toBeInTheDocument()
})

it('asistencia del estudiante: no pide nada del docente; si falla avisa y, al reintentar sin cursos, lo dice', async () => {
  const pedido = vi.fn()
  server.use(
    yo,
    http.get(URL_SECCIONES, () => {
      pedido()
      return HttpResponse.json({}, { status: 403 })
    }),
    http.get('http://localhost:8000/api/v1/secciones/*', () => {
      pedido()
      return HttpResponse.json({}, { status: 403 })
    }),
    http.get(URL_ASISTENCIA, () => HttpResponse.json({}, { status: 500 })),
  )
  pintar('/asistencia')
  expect(
    await screen.findByText('No se pudo cargar tu asistencia.'),
  ).toBeInTheDocument()

  server.use(
    http.get(URL_ASISTENCIA, () =>
      HttpResponse.json({ ...ASISTENCIA, secciones: [] }),
    ),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(
    await screen.findByText('No tienes cursos matriculados en este periodo.'),
  ).toBeInTheDocument()
  expect(pedido).not.toHaveBeenCalled()
})

it('asistencia del estudiante: la pestaña «Asistencia» está activa y «Calificaciones» lleva a `/calificaciones`', async () => {
  server.use(yo, asistenciaEstudiante, calificaciones)
  const router = crear('/asistencia?curso=ISEE504', true)
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  const registro = await screen.findByRole('navigation', {
    name: 'Calificaciones y asistencia',
  })
  expect(
    within(registro).getByRole('link', { name: 'Asistencia' }),
  ).toHaveAttribute('aria-current', 'page')
  fireEvent.click(
    within(registro).getByRole('link', { name: 'Calificaciones' }),
  )
  await waitFor(() =>
    expect(router.state.location.pathname).toBe('/calificaciones'),
  )
})

it('asistencia del docente: no pide la asistencia del estudiante', async () => {
  const pedido = vi.fn()
  server.use(
    docente,
    secciones,
    ...sesiones,
    http.get(URL_ASISTENCIA, () => {
      pedido()
      return HttpResponse.json({}, { status: 403 })
    }),
  )
  pintar('/asistencia')
  await screen.findByRole('table')
  expect(pedido).not.toHaveBeenCalled()
  expect(
    screen.queryByRole('navigation', { name: 'Calificaciones y asistencia' }),
  ).not.toBeInTheDocument()
})

it('asistencia: si fallan las secciones avisa y, al reintentar sin ellas, lo dice', async () => {
  server.use(
    docente,
    http.get(URL_SECCIONES, () => HttpResponse.json({}, { status: 500 })),
  )
  pintar('/asistencia')
  expect(
    await screen.findByText('No se pudieron cargar tus secciones.'),
  ).toBeInTheDocument()

  server.use(
    http.get(URL_SECCIONES, () =>
      HttpResponse.json({ periodo: null, secciones: [] }),
    ),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(
    await screen.findByText('No tienes secciones en este periodo.'),
  ).toBeInTheDocument()
})

it('plan sin sesión redirige a ingresar', async () => {
  expect(await destino('/plan', false)).toBe('/ingresar')
})

it('plan: desde el menú, con la banda, el plan propio marcado, el resumen del servidor e «Imprimir plan»', async () => {
  const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {})
  server.use(
    yo,
    inicio,
    http.get(URL_PLAN, () => HttpResponse.json(PLAN)),
  )
  pintar('/')
  await screen.findByRole('heading', { level: 1, name: 'Espacio de trabajo' })
  fireEvent.click(screen.getByRole('button', { name: 'Aplicación' }))
  const menu = screen.getByRole('dialog', { name: 'Menú Aplicación' })
  fireEvent.click(within(menu).getByRole('link', { name: 'Plan Académico' }))

  expect(
    await screen.findByRole('heading', {
      level: 1,
      name: 'Plan Académico · Plan de estudios 2023',
    }),
  ).toBeInTheDocument()
  expect(screen.getAllByText('Vigente').length).toBeGreaterThan(0)
  const propio = within(
    screen.getByRole('region', { name: 'Lista de planes de estudio' }),
  ).getByRole('row', { current: true })
  expect(propio).toHaveTextContent('Plan de estudios 2023')
  expect(propio).toHaveTextContent('Tu plan')
  const cursos = screen.getByRole('region', { name: 'Cursos del plan 2023' })
  expect(cursos).toHaveTextContent('26 de 61')
  expect(cursos).toHaveTextContent('05 - Quinto')
  expect(cursos).toHaveTextContent('14.37')

  fireEvent.click(screen.getByRole('button', { name: 'Imprimir plan' }))
  expect(imprimir).toHaveBeenCalledOnce()
})

it('plan: si el plan está cerrado, la banda dice «Cerrado» y no «Vigente»', async () => {
  server.use(
    yo,
    http.get(URL_PLAN, () =>
      HttpResponse.json({ ...PLAN, plan: { ...PLAN.plan, estado: 'cerrado' } }),
    ),
  )
  pintar('/plan')
  await screen.findByRole('heading', {
    level: 1,
    name: 'Plan Académico · Plan de estudios 2023',
  })
  expect(screen.getAllByText('Cerrado').length).toBeGreaterThan(0)
  expect(screen.queryByText('Vigente')).not.toBeInTheDocument()
})

it('plan: si falla avisa y, al reintentar, muestra el plan', async () => {
  server.use(
    yo,
    http.get(URL_PLAN, () => HttpResponse.json({}, { status: 500 })),
  )
  pintar('/plan')
  expect(
    await screen.findByText('No se pudo cargar tu plan académico.'),
  ).toBeInTheDocument()

  server.use(http.get(URL_PLAN, () => HttpResponse.json(PLAN)))
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(
    await screen.findByRole('heading', {
      level: 1,
      name: 'Plan Académico · Plan de estudios 2023',
    }),
  ).toBeInTheDocument()
})

it('plan: elegir una fila deja el plan en la URL, marca solo esa y «atrás» vuelve al tuyo', async () => {
  server.use(
    yo,
    http.get(URL_PLAN, () => HttpResponse.json(PLAN)),
    http.get(URL_PLAN_2026, () => HttpResponse.json(PLAN_2026)),
  )
  const router = crear('/plan', true)
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  const lista = await screen.findByRole('region', {
    name: 'Lista de planes de estudio',
  })
  const marcada = () => within(lista).getByRole('row', { current: true })

  // Enter sobre un enlace es un clic.
  fireEvent.click(
    within(lista).getByRole('link', { name: 'Plan de estudios 2026' }),
  )
  await screen.findByRole('tab', { name: 'Cursos del plan (2)' })
  expect(router.state.location.search).toEqual({ plan: 3 })
  expect(marcada()).toHaveTextContent('Plan de estudios 2026')
  expect(within(lista).getAllByRole('link', { current: 'page' })).toHaveLength(
    1,
  )

  router.history.back()
  await screen.findByRole('tab', { name: /^Equivalencias/ })
  expect(marcada()).toHaveTextContent('Tu plan')

  // El resto de la fila hace lo mismo que el nombre. Desde «Equivalencias», el
  // otro plan abre en sus cursos.
  fireEvent.click(screen.getByRole('tab', { name: /^Equivalencias/ }))
  fireEvent.click(within(lista).getByRole('cell', { name: '2026A' }))
  expect(
    await screen.findByRole('tab', { name: 'Cursos del plan (2)' }),
  ).toHaveAttribute('aria-selected', 'true')
  expect(
    screen.getByRole('tabpanel', { name: 'Cursos del plan (2)' }),
  ).toBeInTheDocument()
  fireEvent.click(screen.getByRole('link', { name: 'Volver a tu plan' }))
  await screen.findByRole('tab', { name: /^Equivalencias/ })
  expect(router.state.location.search).toEqual({})
  expect(
    screen.getByRole('region', { name: 'Cursos del plan 2023' }),
  ).toHaveFocus()
})

it('plan: un «?plan=» que no existe muestra el tuyo', async () => {
  server.use(
    yo,
    http.get(URL_PLAN, () => HttpResponse.json(PLAN)),
  )
  pintar('/plan?plan=999')
  expect(
    await screen.findByRole('tab', { name: /^Equivalencias/ }),
  ).toBeInTheDocument()
  expect(
    within(
      screen.getByRole('region', { name: 'Lista de planes de estudio' }),
    ).getByRole('row', { current: true }),
  ).toHaveTextContent('Tu plan')
})

const calificaciones = http.get(URL_CALIFICACIONES, () =>
  HttpResponse.json(CALIFICACIONES),
)

it('calificaciones sin sesión redirige a ingresar', async () => {
  expect(await destino('/calificaciones', false)).toBe('/ingresar')
})

it('calificaciones: abre el periodo en curso con su pestaña activa; elegir curso o periodo cambia la URL sin sumar historial', async () => {
  server.use(yo, calificaciones)
  const router = crear('/calificaciones', true)
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  expect(
    await screen.findByRole('heading', {
      level: 2,
      name: 'Calificaciones · ISEE503 Programación Web II',
    }),
  ).toBeInTheDocument()
  const pestanas = screen.getByRole('navigation', { name: 'Ventanas abiertas' })
  const enlace = within(pestanas).getByRole('link', {
    name: 'Registro de Calificaciones',
  })
  expect(enlace).toHaveAttribute('aria-current', 'page')
  expect(enlace).toHaveAttribute('href', '/calificaciones')
  // Pestañas del celular: `rutaDe('notas')` resuelve la ruta del estudiante y, aun con
  // `?curso=` en la URL (abajo), la pestaña activa sigue marcada.
  const registro = screen.getByRole('navigation', {
    name: 'Calificaciones y asistencia',
  })
  expect(
    within(registro).getByRole('link', { name: 'Calificaciones' }),
  ).toHaveAttribute('aria-current', 'page')
  expect(
    within(registro).getByRole('link', { name: 'Asistencia' }),
  ).toHaveAttribute('href', '/asistencia')
  const entradas = router.history.length

  fireEvent.click(
    screen.getByRole('button', { name: /ISEE504 · Sistemas Digitales/ }),
  )
  expect(
    await screen.findByRole('heading', {
      level: 2,
      name: 'Calificaciones · ISEE504 Sistemas Digitales',
    }),
  ).toBeInTheDocument()
  expect(router.state.location.search).toEqual({
    periodo: '2026B',
    curso: 'ISEE504',
  })
  expect(
    within(registro).getByRole('link', { name: 'Calificaciones' }),
  ).toHaveAttribute('aria-current', 'page')

  fireEvent.change(screen.getByRole('combobox', { name: 'Periodo' }), {
    target: { value: '2026A' },
  })
  expect(
    await screen.findByRole('heading', {
      level: 2,
      name: 'Calificaciones · ISEE402 Base de Datos II',
    }),
  ).toBeInTheDocument()
  expect(router.state.location.search).toEqual({ periodo: '2026A' })
  expect(router.history.length).toBe(entradas)
})

it.each([
  ['?periodo=2026A&curso=ISEE402', 'Calificaciones · ISEE402 Base de Datos II'],
  [
    '?periodo=2026B&curso=ISEE504',
    'Calificaciones · ISEE504 Sistemas Digitales',
  ],
  // Un curso o periodo que no lleva cae al primero.
  [
    '?periodo=2026B&curso=NADA999',
    'Calificaciones · ISEE503 Programación Web II',
  ],
  ['?periodo=1999A', 'Calificaciones · ISEE503 Programación Web II'],
])('calificaciones: %s abre «%s»', async (busqueda, titulo) => {
  server.use(yo, calificaciones)
  pintar(`/calificaciones${busqueda}`)
  expect(
    await screen.findByRole('heading', { level: 2, name: titulo }),
  ).toBeInTheDocument()
})

it('calificaciones: si falla avisa y, al reintentar sin periodos, lo dice', async () => {
  server.use(
    yo,
    http.get(URL_CALIFICACIONES, () => HttpResponse.json({}, { status: 500 })),
  )
  pintar('/calificaciones')
  expect(
    await screen.findByText('No se pudieron cargar tus calificaciones.'),
  ).toBeInTheDocument()

  server.use(
    http.get(URL_CALIFICACIONES, () => HttpResponse.json({ periodos: [] })),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
  expect(
    await screen.findByText('No tienes cursos con calificaciones.'),
  ).toBeInTheDocument()
  // Sin periodos también hay banda y «Volver» en el celular.
  expect(
    screen.getByRole('link', { name: 'Volver al espacio de trabajo' }),
  ).toBeInTheDocument()
})

const URL_DEUDA = 'http://localhost:8000/api/v1/estudiante/deuda'
const DOCENTE_DEUDA = http.get('http://localhost:8000/api/v1/yo', () =>
  HttpResponse.json({
    persona_id: 2,
    nombres: 'Mario',
    apellido_paterno: 'Villanueva',
    apellido_materno: 'Salas',
    correo: 'mario.villanueva@unac.edu.pe',
    roles: ['docente'],
  }),
)

it('deudas: abre con la banda, el resumen y la barra la marca activa', async () => {
  server.use(
    yo,
    http.get(URL_DEUDA, () => HttpResponse.json(DEUDA)),
  )
  pintar('/deudas')
  expect(
    await screen.findByRole('region', { name: 'Resumen' }),
  ).toBeInTheDocument()
  // Banda y barra de título llevan el mismo título (sin el nombre del alumno).
  expect(
    screen.getAllByRole('heading', { level: 1, name: 'Deudas y pagos' }),
  ).toHaveLength(2)
  // La banda (escritorio) y la barra de título (celular) traen su enlace.
  const volver = screen.getAllByRole('link', { name: 'Volver a Matrícula' })
  expect(volver).toHaveLength(2)
  for (const enlace of volver)
    expect(enlace).toHaveAttribute('href', '/matricula')
  expect(
    within(
      screen.getByRole('navigation', { name: 'Ventanas abiertas' }),
    ).getByRole('link', { name: 'Deudas y pagos' }),
  ).toHaveAttribute('aria-current', 'page')
})

it.each([
  ['cancelado', 'No se completó el pago.'],
  ['otra-cosa', null],
])('deudas: `?pago=%s` al volver de Stripe', async (pago, mensaje) => {
  server.use(
    yo,
    http.get(URL_DEUDA, () => HttpResponse.json(DEUDA)),
  )
  pintar(`/deudas?pago=${pago}`)
  await screen.findByRole('region', { name: 'Resumen' })
  if (mensaje) expect(screen.getByText(mensaje)).toBeInTheDocument()
  else expect(screen.queryByText(/tu pago|el pago/)).not.toBeInTheDocument()
})

it('deudas: el docente no pide la API del estudiante', async () => {
  const pedido = vi.fn()
  server.use(
    DOCENTE_DEUDA,
    http.get(URL_DEUDA, () => {
      pedido()
      return HttpResponse.json({ deuda_pendiente: true })
    }),
  )
  pintar('/deudas')
  expect(
    await screen.findByText('Esta ventana es solo para estudiantes.'),
  ).toBeInTheDocument()
  expect(
    screen.getByRole('heading', { level: 1, name: 'Deudas y pagos' }),
  ).toBeInTheDocument()
  expect(pedido).not.toHaveBeenCalled()
})

it('matrícula: si «Verificar pago» falla, la página conserva sus datos y lo avisa', async () => {
  server.use(yo, matriculaCon('borrador'))
  pintar('/matricula')
  const [boton] = await screen.findAllByRole('button', {
    name: 'Verificar pago',
  })
  server.use(
    http.get(URL_MATRICULA, () => HttpResponse.json({}, { status: 500 })),
  )
  fireEvent.click(boton)
  // Escritorio y celular: el mismo mensaje en cada panel.
  expect(
    await screen.findAllByText('No se pudo verificar. Inténtalo de nuevo.'),
  ).toHaveLength(2)
  expect(screen.queryByText('No se pudo cargar la matrícula.')).toBeNull()
  expect(screen.getAllByText(/Matrícula · 2027A/).length).toBeGreaterThan(0)
})

it.each([
  [false, 'Alertas, 1 sin leer'],
  [true, 'Alertas, 2 sin leer'],
])(
  'la alerta «Pago pendiente» sale solo con deuda (%s)',
  async (deuda, name) => {
    server.use(
      yo,
      inicio,
      http.get(URL_DEUDA, () => HttpResponse.json({ deuda_pendiente: deuda })),
    )
    pintar('/')
    await waitFor(() =>
      expect(screen.getAllByRole('button', { name })).toHaveLength(2),
    )
  },
)
