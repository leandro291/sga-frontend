import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { afterEach, expect, it, vi } from 'vitest'
import {
  INICIO,
  URL_INICIO,
} from '@/features/espacio-estudiante/testing/inicio'
import {
  MATRICULA,
  URL_MATRICULA,
} from '@/features/matricula/testing/matricula'
import { server } from '@/testing/server'
import { routeTree } from './routeTree.gen'

vi.mock('@clerk/react', () => ({
  SignIn: () => null,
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
  expect(
    await screen.findByText('jueves 3 de diciembre · Periodo 2026B'),
  ).toBeInTheDocument()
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

it('inicio por rol: el docente no pide el endpoint del estudiante', async () => {
  const pedido = vi.fn()
  server.use(
    http.get('http://localhost:8000/api/v1/yo', () =>
      HttpResponse.json({
        persona_id: 2,
        nombres: 'Mario',
        apellido_paterno: 'Villanueva',
        apellido_materno: 'Salas',
        correo: 'mario.villanueva@unac.edu.pe',
        roles: ['docente'],
      }),
    ),
    http.get(URL_INICIO, () => {
      pedido()
      return HttpResponse.json(INICIO)
    }),
  )
  pintar('/')
  expect(
    await screen.findByRole('heading', {
      level: 1,
      name: 'Espacio de trabajo',
    }),
  ).toBeInTheDocument()
  expect(screen.queryByRole('region')).not.toBeInTheDocument()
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

const URL_DEUDA = 'http://localhost:8000/api/v1/estudiante/deuda'
const DOCENTE = http.get('http://localhost:8000/api/v1/yo', () =>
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
    http.get(URL_DEUDA, () => HttpResponse.json({ deuda_pendiente: true })),
  )
  pintar('/deudas')
  expect(
    await screen.findByRole('region', { name: 'Resumen' }),
  ).toBeInTheDocument()
  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Deudas y pagos · Quispe Rojas',
    }),
  ).toBeInTheDocument()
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

it('deudas: el docente no pide la API del estudiante', async () => {
  const pedido = vi.fn()
  server.use(
    DOCENTE,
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
