import * as z from 'zod'

const esquema = z.object({
  VITE_API_URL: z.url(),
})

export const env = esquema.parse(import.meta.env)
