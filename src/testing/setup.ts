import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach } from 'vitest'
import { server } from './server'

// Se enciende al cargar el archivo (no en beforeAll): openapi-fetch guarda
// `globalThis.fetch` al crear el cliente, y MSW debe parchearlo antes de eso.
server.listen({ onUnhandledFrame: 'error' })

// jsdom 31 no trae showModal ni close: basta con el atributo `open`, el evento
// y enfocar el primer control, como hace el navegador.
HTMLDialogElement.prototype.showModal = function () {
  this.setAttribute('open', '')
  this.querySelector<HTMLElement>(
    'button:not(:disabled), input:not(:disabled), a[href]',
  )?.focus()
}
HTMLDialogElement.prototype.close = function () {
  if (!this.open) return
  this.removeAttribute('open')
  this.dispatchEvent(new Event('close'))
}
afterEach(() => {
  cleanup()
  server.resetHandlers()
})
afterAll(() => server.close())
