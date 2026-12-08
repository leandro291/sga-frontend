import createFetchClient from 'openapi-fetch'
import createClient from 'openapi-react-query'
import { env } from '@/config/env'
import type { paths } from './schema' // generado con pnpm gen:api

type DarToken = () => Promise<string | null>

// app/app.tsx registra `getToken` de Clerk: lib no puede usar hooks ni importar de app.
let darToken: DarToken = async () => null

export function registrarToken(fn: DarToken) {
  darToken = fn
}

export const fetchClient = createFetchClient<paths>({
  baseUrl: env.VITE_API_URL,
})
fetchClient.use({
  async onRequest({ request }) {
    const token = await darToken()
    if (token) request.headers.set('Authorization', `Bearer ${token}`)
    return request
  },
})
export const $api = createClient(fetchClient)
