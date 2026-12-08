import * as z from 'zod'

const esquema = z.object({
  VITE_API_URL: z.url(),
  VITE_CLERK_PUBLISHABLE_KEY: z.string().startsWith('pk_'),
})

export const env = esquema.parse(import.meta.env)
