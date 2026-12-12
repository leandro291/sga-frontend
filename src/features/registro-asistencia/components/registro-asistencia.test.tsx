import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import {
  AHORA,
  DETALLE_AHORA,
  DETALLE_REGISTRADA,
  detalleDe,
  PROGRAMADA,
  REGISTRADA,
  SECCION,
  SESIONES,
  urlSesion,
  urlSesiones,
} from '../testing/asistencia'
import { RegistroAsistencia } from './registro-asistencia'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

const URL_AHORA = urlSesion(2, 1, 14)

function montar() {
  server.use(
    http.get(urlSesiones(2), () => HttpResponse.json({ sesiones: SESIONES })),
    http.get(URL_AHORA, () => HttpResponse.json(DETALLE_AHORA)),
    http.get(urlSesion(2, 1, 13), () => HttpResponse.json(DETALLE_REGISTRADA)),
    http.get(urlSesion(2, 2, 14), () =>
      HttpResponse.json(detalleDe(PROGRAMADA)),
    ),
  )
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <RegistroAsistencia
          seccion={SECCION}
          periodo="2026B"
          docente="Jorge Villanueva Ríos"
          selector={<p>Selector de sección</p>}
        />
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return screen.findByRole('table')
}

// La banda, la barra de la tabla y el pie del celular repiten el botón.
const botones = (name: string) => screen.getAllByRole('button', { name })
const pulsar = (name: string) => fireEvent.click(botones(name)[0])
const mensaje = (texto: string) =>
  screen.getByText(texto, { selector: '[role="status"]' })
const dato = (etiqueta: string) =>
  screen.getByText(etiqueta, { selector: 'dt' }).nextSibling
const radios = () => within(screen.getByRole('table')).getAllByRole('radio')

it('una pendiente se marca, se guarda y pasa a Registrada con las faltas del servidor', async () => {
  await montar()
  expect(dato('Sesión')).toHaveTextContent('(T) Teoría · Semana 14')
  expect(dato('Marcados')).toHaveTextContent('0 de 3')
  expect(mensaje('Faltan 3 alumnos por marcar.')).toBeInTheDocument()
  for (const b of botones('Guardar asistencia'))
    expect(b).toHaveAttribute('aria-disabled', 'true')

  const guardada = detalleDe(
    { ...AHORA, estado: 'registrada' },
    ['A', 'A', 'A'],
    '2026-12-03T15:20:00Z',
  )
  guardada.alumnos[2].faltas = 3
  server.use(
    http.put(URL_AHORA, () => HttpResponse.json(guardada)),
    http.get(URL_AHORA, () => HttpResponse.json(guardada)),
    http.get(urlSesiones(2), () =>
      HttpResponse.json({
        sesiones: [REGISTRADA, { ...AHORA, estado: 'registrada' }, PROGRAMADA],
      }),
    ),
  )
  pulsar('Marcar los que faltan como Asistió')
  expect(mensaje('Todos los alumnos están marcados.')).toBeInTheDocument()
  expect(dato('Marcados')).toHaveTextContent('3 de 3')
  pulsar('Guardar asistencia')

  const aviso = await screen.findByText('Asistencia registrada a las 10:20.')
  await waitFor(() => expect(aviso).toHaveFocus())
  expect(screen.getByRole('table')).toHaveTextContent('3 de 32')
  for (const radio of radios()) expect(radio).toBeDisabled()
  // Sigue en la misma sesión aunque ya no esté pendiente.
  expect(dato('Sesión')).toHaveTextContent('Semana 14')
  expect(botones('Modificar asistencia').length).toBeGreaterThan(0)
})

it('una registrada se modifica, se cancela sin cambios y se guarda con cambios', async () => {
  await montar()
  pulsar('Sesión anterior')
  const registrada = await screen.findByText(
    'Asistencia registrada a las 10:15.',
  )
  for (const radio of radios()) expect(radio).toBeDisabled()

  pulsar('Modificar asistencia')
  expect(mensaje('Modificando la asistencia del Jue 26 nov.')).toHaveFocus()
  // Sin cambios no se puede guardar.
  for (const b of botones('Guardar cambios'))
    expect(b).toHaveAttribute('aria-disabled', 'true')
  const tardanza = () =>
    within(screen.getByRole('table')).getAllByRole('radio', {
      name: 'T Tardanza',
    })[0]
  fireEvent.click(tardanza())
  expect(botones('Guardar cambios')[0]).toHaveAttribute(
    'aria-disabled',
    'false',
  )

  // El borrador se conserva al cambiar de sesión.
  pulsar('Sesión siguiente')
  await screen.findByText('Faltan 3 alumnos por marcar.')
  pulsar('Sesión anterior')
  await screen.findByText('Modificando la asistencia del Jue 26 nov.')
  expect(tardanza()).toBeChecked()

  pulsar('Cancelar')
  expect(registrada).toHaveFocus()
  expect(tardanza()).not.toBeChecked()

  const corregida = detalleDe(
    REGISTRADA,
    ['T', 'F', 'T'],
    '2026-12-03T16:05:00Z',
  )
  server.use(
    http.put(urlSesion(2, 1, 13), () => HttpResponse.json(corregida)),
    http.get(urlSesion(2, 1, 13), () => HttpResponse.json(corregida)),
  )
  pulsar('Modificar asistencia')
  fireEvent.click(tardanza())
  pulsar('Guardar cambios')
  await screen.findByText('Cambios guardados a las 11:05.')
  expect(tardanza()).toBeChecked()
  expect(tardanza()).toBeDisabled()
})

it('la programada no deja marcar ni guardar', async () => {
  await montar()
  pulsar('Sesión siguiente')
  await screen.findByText(
    'Esta sesión es el Vie 4 dic. Podrás registrarla ese día.',
  )
  await waitFor(() =>
    expect(dato('Sesión')).toHaveTextContent('Grupo 90G · Semana 14'),
  )
  for (const radio of await screen.findAllByRole('radio'))
    expect(radio).toBeDisabled()
  for (const b of botones('Guardar asistencia'))
    expect(b).toHaveAttribute('aria-disabled', 'true')
  expect(botones('Marcar los que faltan como Asistió')[0]).toHaveAttribute(
    'aria-disabled',
    'true',
  )
})

it('un 409 muestra su texto y el borrador queda', async () => {
  await montar()
  server.use(
    http.put(URL_AHORA, () =>
      HttpResponse.json(
        { detail: 'Esta sesión todavía no empieza.' },
        { status: 409 },
      ),
    ),
  )
  pulsar('Marcar los que faltan como Asistió')
  pulsar('Guardar asistencia')
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Esta sesión todavía no empieza.',
  )
  expect(dato('Marcados')).toHaveTextContent('3 de 3')
  fireEvent.click(screen.getByRole('button', { name: 'Cerrar aviso' }))
  await waitFor(() =>
    expect(screen.queryByRole('alert')).not.toBeInTheDocument(),
  )
})

it('sin sesiones lo dice; si fallan, avisa y deja reintentar', async () => {
  server.use(
    http.get(urlSesiones(2), () => HttpResponse.json({}, { status: 500 })),
  )
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <RegistroAsistencia seccion={SECCION} periodo="2026B" selector={null} />
      ),
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  expect(
    await screen.findByText('No se pudieron cargar las sesiones.'),
  ).toBeInTheDocument()
  server.use(
    http.get(urlSesiones(2), () => HttpResponse.json({ sesiones: [] })),
  )
  pulsar('Reintentar')
  expect(
    await screen.findByText('No hay sesiones en esta sección.'),
  ).toBeInTheDocument()
})
