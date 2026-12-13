import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { server } from '@/testing/server'
import {
  AHORA,
  ALUMNOS,
  DETALLE_AHORA,
  detalleDe,
  SESIONES,
  urlSesion,
  urlSesiones,
} from '../testing/asistencia'
import { useGuardarSesion, useSesion, useSesiones } from './use-asistencia'

vi.mock('@clerk/react', () => ({ useAuth: () => ({ userId: 'user_1' }) }))

const URL_AHORA = urlSesion(2, 1, 14)

function pintar() {
  const cliente = new QueryClient()
  return renderHook(
    () => ({
      sesiones: useSesiones(2),
      sesion: useSesion(2, 1, 14),
      guardar: useGuardarSesion(2),
    }),
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={cliente}>{children}</QueryClientProvider>
      ),
    },
  )
}

const marcados = ALUMNOS.map((a) => ({ ...a, estado: 'A' as const }))
const variables = { horario_id: 1, semana: 14, alumnos: marcados }

it('lee la lista y el detalle; al guardar manda solo las marcas y actualiza la caché', async () => {
  let cuerpo: unknown
  let lecturas = 0
  server.use(
    http.get(urlSesiones(2), () => {
      lecturas++
      return HttpResponse.json({ sesiones: SESIONES })
    }),
    http.get(URL_AHORA, () => HttpResponse.json(DETALLE_AHORA)),
    http.put(URL_AHORA, async ({ request }) => {
      cuerpo = await request.json()
      return HttpResponse.json(
        detalleDe({ ...AHORA, estado: 'registrada' }, ['A', 'A', 'A']),
      )
    }),
  )
  const { result } = pintar()
  await waitFor(() => expect(result.current.sesion.data).toEqual(DETALLE_AHORA))
  await waitFor(() => expect(result.current.sesiones.data).toBeDefined())

  await act(() => result.current.guardar.mutateAsync(variables))
  expect(cuerpo).toEqual({
    marcas: [
      { detalle_id: 11, estado: 'A' },
      { detalle_id: 12, estado: 'A' },
      { detalle_id: 13, estado: 'A' },
    ],
  })
  await waitFor(() =>
    expect(result.current.sesion.data?.estado).toBe('registrada'),
  )
  // La lista de sesiones se vuelve a pedir.
  await waitFor(() => expect(lecturas).toBe(2))
})

it.each([
  [409, 'Esta sesión todavía no empieza.', 'Esta sesión todavía no empieza.'],
  [422, 'Marca a todos los alumnos.', 'Marca a todos los alumnos.'],
  [422, [{ msg: 'x' }], 'No se pudo guardar. Inténtalo de nuevo.'],
])('un %i deja el detail como mensaje', async (status, detail, mensaje) => {
  server.use(
    http.get(urlSesiones(2), () => HttpResponse.json({ sesiones: SESIONES })),
    http.get(URL_AHORA, () => HttpResponse.json(DETALLE_AHORA)),
    http.put(URL_AHORA, () => HttpResponse.json({ detail }, { status })),
  )
  const { result } = pintar()
  act(() => result.current.guardar.mutate(variables))
  await waitFor(() => expect(result.current.guardar.error).toBeTruthy())
  expect(result.current.guardar.error).toMatchObject({
    message: mensaje,
    cause: status,
  })
})
