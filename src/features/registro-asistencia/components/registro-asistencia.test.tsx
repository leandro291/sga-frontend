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
import { type ReactNode, useState } from 'react'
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
// La registrada de antes dice su fecha; la hora, solo lo recién guardado.
const YA_REGISTRADA = 'Asistencia de la sesión del Jue 26 nov.'
const AVISO_AHORA =
  'Sesión del Jue 3 dic · (T) Teoría · 08:00 a 09:40 · ISEE504 02S.'

function pintar(component: () => ReactNode) {
  const router = createRouter({
    routeTree: createRootRoute({ component }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

function montar() {
  server.use(
    http.get(urlSesiones(2), () => HttpResponse.json({ sesiones: SESIONES })),
    http.get(URL_AHORA, () => HttpResponse.json(DETALLE_AHORA)),
    http.get(urlSesion(2, 1, 13), () => HttpResponse.json(DETALLE_REGISTRADA)),
    http.get(urlSesion(2, 2, 14), () =>
      HttpResponse.json(detalleDe(PROGRAMADA)),
    ),
  )
  pintar(() => (
    <RegistroAsistencia
      seccion={SECCION}
      periodo="2026B"
      docente="Jorge Villanueva Ríos"
      selector={<p>Selector de sección</p>}
    />
  ))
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
        sesiones: [
          REGISTRADA,
          { ...AHORA, estado: 'registrada', ahora: false },
          { ...PROGRAMADA, estado: 'pendiente' },
        ],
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
  // Sigue en la misma sesión aunque la inicial sería ahora la pendiente.
  await screen.findByRole('button', { name: /Grupo 90G.*: pendiente/ })
  expect(dato('Sesión')).toHaveTextContent('(T) Teoría · Semana 14')
  expect(botones('Modificar asistencia').length).toBeGreaterThan(0)
})

it('una registrada se modifica, se cancela sin cambios y se guarda con cambios', async () => {
  await montar()
  pulsar('Sesión anterior')
  const registrada = await screen.findByText(YA_REGISTRADA)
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

/** Un `PUT` que no responde hasta llamar a `responder`. */
function putRetenido(url: string) {
  const envios = vi.fn()
  let responder!: (respuesta: Response) => void
  const respuesta = new Promise<Response>((resolver) => {
    responder = resolver
  })
  server.use(
    http.put(url, () => {
      envios()
      return respuesta
    }),
  )
  return { envios, responder }
}

const rechazo = () =>
  HttpResponse.json(
    { detail: 'Esta sesión todavía no empieza.' },
    { status: 409 },
  )

const esperarGuardando = () =>
  waitFor(() => {
    for (const radio of radios()) expect(radio).toBeDisabled()
  })

it('mientras guarda no se reenvía, no se marca ni se cancela', async () => {
  await montar()
  pulsar('Sesión anterior')
  await screen.findByText(YA_REGISTRADA)
  pulsar('Modificar asistencia')
  fireEvent.click(radios()[1])
  const put = putRetenido(urlSesion(2, 1, 13))
  pulsar('Guardar cambios')

  await esperarGuardando()
  for (const b of botones('Cancelar'))
    expect(b).toHaveAttribute('aria-disabled', 'true')
  pulsar('Cancelar')
  pulsar('Guardar cambios')
  expect(mensaje('Modificando la asistencia del Jue 26 nov.')).toBeVisible()
  expect(radios()[1]).toBeChecked()

  put.responder(rechazo())
  // El fallo sale y el borrador sigue.
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Esta sesión todavía no empieza.',
  )
  expect(radios()[1]).toBeChecked()
  expect(put.envios).toHaveBeenCalledTimes(1)
})

it('cancelar otra sesión con un guardado en vuelo no suelta su resultado', async () => {
  await montar()
  pulsar('Sesión anterior')
  await screen.findByText(YA_REGISTRADA)
  pulsar('Modificar asistencia')
  pulsar('Sesión siguiente')
  await screen.findByText('Faltan 3 alumnos por marcar.')
  pulsar('Marcar los que faltan como Asistió')
  const put = putRetenido(URL_AHORA)
  pulsar('Guardar asistencia')
  await esperarGuardando()

  pulsar('Sesión anterior')
  await screen.findByText('Modificando la asistencia del Jue 26 nov.')
  pulsar('Cancelar')
  expect(mensaje('Modificando la asistencia del Jue 26 nov.')).toBeVisible()

  const guardada = detalleDe(
    { ...AHORA, estado: 'registrada' },
    ['A', 'A', 'A'],
    '2026-12-03T15:20:00Z',
  )
  server.use(http.get(URL_AHORA, () => HttpResponse.json(guardada)))
  put.responder(HttpResponse.json(guardada))
  await waitFor(() =>
    expect(botones('Cancelar')[0]).toHaveAttribute('aria-disabled', 'false'),
  )
  pulsar('Sesión siguiente')
  expect(
    await screen.findByText('Asistencia registrada a las 10:20.'),
  ).toBeInTheDocument()
})

it('el fallo sale aunque se mire otra sesión y dice de cuál es', async () => {
  await montar()
  pulsar('Marcar los que faltan como Asistió')
  const put = putRetenido(URL_AHORA)
  pulsar('Guardar asistencia')
  await esperarGuardando()
  pulsar('Sesión anterior')
  await screen.findByText(YA_REGISTRADA)
  pulsar('Modificar asistencia')

  put.responder(rechazo())
  const aviso = await screen.findByRole('alert')
  expect(aviso).toHaveTextContent(AVISO_AHORA)
  // Cancelar otra sesión no se lleva el aviso.
  await waitFor(() =>
    expect(botones('Cancelar')[0]).toHaveAttribute('aria-disabled', 'false'),
  )
  pulsar('Cancelar')
  expect(screen.getByRole('alert')).toBeInTheDocument()
})

const OTRA = { ...SECCION, id: 3, seccion: '01S' }

/** La pantalla con un selector que de verdad cambia de sección. */
function DosSecciones() {
  const [seccion, setSeccion] = useState(SECCION)
  return (
    <RegistroAsistencia
      seccion={seccion}
      periodo="2026B"
      selector={
        <button
          type="button"
          onClick={() => setSeccion(seccion === SECCION ? OTRA : SECCION)}
        >
          Cambiar de sección
        </button>
      }
    />
  )
}

function montarDosSecciones() {
  server.use(
    http.get(urlSesiones(2), () => HttpResponse.json({ sesiones: SESIONES })),
    http.get(URL_AHORA, () => HttpResponse.json(DETALLE_AHORA)),
    http.get(urlSesiones(3), () => HttpResponse.json({ sesiones: [] })),
  )
  pintar(DosSecciones)
  return screen.findByRole('table')
}

/** Va a la otra sección (sin sesiones) o vuelve a la primera. */
async function cambiarDeSeccion() {
  const enLaPrimera = !!screen.queryByRole('table')
  pulsar('Cambiar de sección')
  if (enLaPrimera) await screen.findByText('No hay sesiones en esta sección.')
  else await screen.findByRole('table')
}

it('al cambiar de sección no se llevan las marcas', async () => {
  await montarDosSecciones()
  pulsar('Marcar los que faltan como Asistió')
  expect(dato('Marcados')).toHaveTextContent('3 de 3')
  await cambiarDeSeccion()
  await cambiarDeSeccion()
  expect(dato('Marcados')).toHaveTextContent('0 de 3')
})

it('al volver a la sección con el guardado en vuelo no se puede reenviar', async () => {
  await montarDosSecciones()
  pulsar('Marcar los que faltan como Asistió')
  const put = putRetenido(URL_AHORA)
  pulsar('Guardar asistencia')
  await esperarGuardando()
  await cambiarDeSeccion()
  await cambiarDeSeccion()

  await esperarGuardando()
  pulsar('Marcar los que faltan como Asistió')
  pulsar('Guardar asistencia')

  const guardada = detalleDe(
    { ...AHORA, estado: 'registrada' },
    ['A', 'A', 'A'],
    '2026-12-03T15:20:00Z',
  )
  server.use(http.get(URL_AHORA, () => HttpResponse.json(guardada)))
  put.responder(HttpResponse.json(guardada))
  await screen.findByText('Asistencia de la sesión del Jue 3 dic.')
  expect(put.envios).toHaveBeenCalledTimes(1)
})

it('tras un rechazo, reintentar con éxito quita el aviso', async () => {
  await montar()
  server.use(http.put(URL_AHORA, rechazo))
  pulsar('Marcar los que faltan como Asistió')
  pulsar('Guardar asistencia')
  expect(await screen.findByRole('alert')).toHaveTextContent(AVISO_AHORA)

  const guardada = detalleDe(
    { ...AHORA, estado: 'registrada' },
    ['A', 'A', 'A'],
    '2026-12-03T15:20:00Z',
  )
  server.use(
    http.put(URL_AHORA, () => HttpResponse.json(guardada)),
    http.get(URL_AHORA, () => HttpResponse.json(guardada)),
  )
  await waitFor(() =>
    expect(botones('Guardar asistencia')[0]).toHaveAttribute(
      'aria-disabled',
      'false',
    ),
  )
  pulsar('Guardar asistencia')
  await screen.findByText('Asistencia registrada a las 10:20.')
  await waitFor(() =>
    expect(screen.queryByRole('alert')).not.toBeInTheDocument(),
  )
})

it('el fallo sale aunque se haya cambiado de sección', async () => {
  await montarDosSecciones()
  const put = putRetenido(URL_AHORA)
  pulsar('Marcar los que faltan como Asistió')
  pulsar('Guardar asistencia')
  await esperarGuardando()
  await cambiarDeSeccion()

  put.responder(rechazo())
  expect(await screen.findByRole('alert')).toHaveTextContent(AVISO_AHORA)
})

it('un 409 muestra su texto, relee la sesión y el borrador queda', async () => {
  await montar()
  const releida = detalleDe(AHORA)
  releida.alumnos[2].faltas = 5
  server.use(
    http.get(URL_AHORA, () => HttpResponse.json(releida)),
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
  await waitFor(() =>
    expect(screen.getByRole('table')).toHaveTextContent('5 de 32'),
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
  pintar(() => (
    <RegistroAsistencia seccion={SECCION} periodo="2026B" selector={null} />
  ))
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
