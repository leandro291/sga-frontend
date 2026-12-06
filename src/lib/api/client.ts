import createFetchClient from 'openapi-fetch'
import createClient from 'openapi-react-query'
import { env } from '@/config/env'
import type { paths } from './schema' // generado con pnpm gen:api

export const fetchClient = createFetchClient<paths>({
  baseUrl: env.VITE_API_URL,
})
export const $api = createClient(fetchClient)
