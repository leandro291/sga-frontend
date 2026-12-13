import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterAll, afterEach } from 'vitest'
import { server } from './server'

// Con la máquina cargada, el segundo por defecto de `findBy*` y `waitFor` no alcanza.
configure({ asyncUtilTimeout: 5000 })

// Se enciende al cargar el archivo (no en beforeAll): openapi-fetch guarda
// `globalThis.fetch` al crear el cliente, y MSW debe parchearlo antes de eso.
server.listen({ onUnhandledFrame: 'error' })

// jsdom 31 no trae showModal ni close: basta con el atributo `open`, el evento,
// enfocar el primer control y, al cerrar, devolver el foco, como hace el navegador.
const antes = new WeakMap<HTMLDialogElement, Element | null>()
HTMLDialogElement.prototype.showModal = function () {
  antes.set(this, document.activeElement)
  this.setAttribute('open', '')
  this.querySelector<HTMLElement>(
    'button:not(:disabled), input:not(:disabled), a[href]',
  )?.focus()
}
HTMLDialogElement.prototype.close = function () {
  if (!this.open) return
  this.removeAttribute('open')
  ;(antes.get(this) as HTMLElement | null)?.focus()
  this.dispatchEvent(new Event('close'))
}
// jsdom no trae matchMedia: por defecto nada pide menos movimiento.
window.matchMedia = (query) =>
  ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }) as unknown as MediaQueryList
afterEach(() => {
  cleanup()
  server.resetHandlers()
})
afterAll(() => server.close())
