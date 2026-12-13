import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { cn } from '@/lib/utils'
import {
  BandaVentana,
  BarraTitulo,
  BotonBanda,
  clasesBotonBanda,
  EnlaceBanda,
} from './banda-ventana'

// `Link` necesita un router: uno de memoria propio, como la muestra.
async function montar(contenido: ReactNode) {
  const raiz = createRootRoute({ component: () => contenido })
  const inicio = createRoute({ getParentRoute: () => raiz, path: '/' })
  const router = createRouter({
    routeTree: raiz.addChildren([inicio]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findAllByRole('heading', { level: 1 })
}

it('la banda tiene el h1 y el estado', async () => {
  await montar(
    <BandaVentana
      carpeta="Gestión Educativa"
      titulo="Matrícula"
      contexto="2027A"
      estado={{ tono: 'borrador', texto: 'Borrador' }}
    />,
  )
  expect(
    screen.getByRole('heading', { level: 1, name: 'Matrícula · 2027A' }),
  ).toBeInTheDocument()
  expect(screen.getByText('Borrador')).toBeInTheDocument()
})

it('sin contexto el título va solo', async () => {
  await montar(<BandaVentana carpeta="Carga académica" titulo="Plan" />)
  expect(
    screen.getByRole('heading', { level: 1, name: 'Plan' }),
  ).toBeInTheDocument()
})

// jsdom no mide: se comparan las clases que fijan el alto (60 px, botón de 40 px).
it('la banda con y sin botones tiene las mismas clases de alto', async () => {
  await montar(
    <>
      <BandaVentana carpeta="Gestión Educativa" titulo="Sin botón" />
      <BandaVentana carpeta="Gestión Educativa" titulo="Con botón">
        <BotonBanda>Imprimir</BotonBanda>
      </BandaVentana>
    </>,
  )
  for (const nombre of ['Sin botón', 'Con botón']) {
    const banda = screen
      .getByRole('heading', { level: 1, name: nombre })
      .closest('.bg-marino')
    expect(banda).toHaveClass('min-h-15', 'py-2.5')
  }
  expect(screen.getByRole('button', { name: 'Imprimir' })).toHaveClass('h-10')
})

// jsdom no mide: se comparan las clases que impiden que la banda se parta (60 px con título largo y dos botones).
it('la banda no se parte: título recortado, grupos sin salto de línea', async () => {
  const titulo = 'Registro de Notas · PW-402 Programación Web II A'
  await montar(
    <BandaVentana
      carpeta="Gestión Educativa"
      titulo="Registro de Notas"
      contexto="PW-402 Programación Web II A"
    >
      <BotonBanda>Publicar notas</BotonBanda>
    </BandaVentana>,
  )
  const h1 = screen.getByRole('heading', { level: 1, name: titulo })
  expect(h1).toHaveClass('min-w-0', 'truncate')
  expect(h1).toHaveAttribute('title', titulo)
  const izquierda = h1.parentElement
  expect(izquierda).toHaveClass('min-w-0', 'flex-nowrap')
  expect(izquierda?.parentElement).toHaveClass('flex-nowrap')
  expect(izquierda?.parentElement).not.toHaveClass('flex-wrap')
  const derecha = screen.getByRole('button', {
    name: 'Publicar notas',
  }).parentElement
  expect(derecha).toHaveClass('flex-none', 'flex-nowrap')
})

it('solo el botón ocupado muestra el cursor de progreso', async () => {
  await montar(
    <BandaVentana carpeta="Gestión Educativa" titulo="Notas">
      <BotonBanda aria-disabled>Publicar</BotonBanda>
      <BotonBanda aria-disabled aria-busy>
        Exportar
      </BotonBanda>
    </BandaVentana>,
  )
  const clases = clasesBotonBanda()
  expect(clases).toContain('aria-busy:cursor-progress')
  expect(clases).not.toContain('aria-disabled:cursor-progress')
  expect(screen.getByRole('button', { name: 'Exportar' })).toHaveAttribute(
    'aria-busy',
    'true',
  )
  expect(screen.getByRole('button', { name: 'Publicar' })).not.toHaveAttribute(
    'aria-busy',
  )
})

// `cn` descartaba `text-15` junto a `text-fondo`: el botón quedaba en 16 px.
it('mezclado con `text-fondo` el botón conserva su tamaño de texto', () => {
  expect(cn(clasesBotonBanda('contorno'), 'text-fondo')).toContain(
    'text-(length:--text-15)',
  )
})

it('los botones de la banda no cambian de alto por variante ni por aria-disabled', async () => {
  await montar(
    <BandaVentana carpeta="Gestión Educativa" titulo="Notas">
      <BotonBanda variante="resalte">Publicar</BotonBanda>
      <BotonBanda aria-disabled>Guardar</BotonBanda>
      <EnlaceBanda to="/">Volver</EnlaceBanda>
    </BandaVentana>,
  )
  expect(screen.getByRole('button', { name: 'Publicar' })).toHaveClass(
    'h-10',
    'bg-resalte',
  )
  expect(screen.getByRole('button', { name: 'Guardar' })).toHaveClass('h-10')
  expect(screen.getByRole('link', { name: 'Volver' })).toHaveClass('h-10')
})

it('el pie de la barra queda dentro de la misma tira', async () => {
  await montar(
    <BarraTitulo
      titulo="Matrícula"
      pie={<button type="button">Imprimir</button>}
    />,
  )
  const tira = screen
    .getByRole('heading', { level: 1 })
    .closest('.bg-marino') as HTMLElement
  expect(within(tira).getByRole('button', { name: 'Imprimir' })).toBeVisible()
})

it('sin volver lleva al inicio y la acción llama a alPulsar', async () => {
  const alPulsar = vi.fn()
  await montar(
    <BarraTitulo
      titulo="Plan Académico"
      accion={{ texto: 'Imprimir plan', alPulsar }}
    />,
  )
  expect(
    screen.getByRole('link', { name: 'Volver al espacio de trabajo' }),
  ).toHaveAttribute('href', '/')
  fireEvent.click(screen.getByRole('button', { name: 'Imprimir plan' }))
  expect(alPulsar).toHaveBeenCalledOnce()
})
