import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach } from 'vitest'
import { server } from './server'

// Se enciende al cargar el archivo (no en beforeAll): openapi-fetch guarda
// `globalThis.fetch` al crear el cliente, y MSW debe parchearlo antes de eso.
server.listen({ onUnhandledFrame: 'error' })
afterEach(() => {
  cleanup()
  server.resetHandlers()
})
afterAll(() => server.close())
