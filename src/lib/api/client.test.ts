import { HttpResponse, http } from 'msw'
import { expect, it } from 'vitest'
import { server } from '@/testing/server'
import { fetchClient, registrarToken } from './client'

async function cabeceraEnviada() {
  let cabecera: string | null = 'sin petición'
  server.use(
    http.get('http://localhost:8000/api/v1/salud', ({ request }) => {
      cabecera = request.headers.get('Authorization')
      return HttpResponse.json({ api: 'ok', base_datos: 'ok' })
    }),
  )
  await fetchClient.GET('/api/v1/salud')
  return cabecera
}

it('manda el token de la sesión', async () => {
  registrarToken(async () => 'token-falso')
  expect(await cabeceraEnviada()).toBe('Bearer token-falso')
})

it('sin sesión no manda cabecera', async () => {
  registrarToken(async () => null)
  expect(await cabeceraEnviada()).toBeNull()
})
