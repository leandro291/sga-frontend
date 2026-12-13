import { expect, it } from 'vitest'

// Las clases de los botones de la banda viven solo en `banda-ventana.tsx`.
// ponytail: no se vigila `outline-fondo`; otras superficies marino (visor, menú, diálogo de pago) lo usan a propósito.
const PROHIBIDAS = [
  'border-sobre-marino-tenue',
  'BOTON_BANDA',
  'BOTON_MARINO',
  'VOLVER',
]

const fuentes = import.meta.glob<string>('/src/**/*.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
})

it('ninguna pantalla escribe clases de botón de banda', () => {
  const sueltos = Object.entries(fuentes).flatMap(([ruta, texto]) =>
    ruta.endsWith('/banda-ventana.tsx')
      ? []
      : PROHIBIDAS.filter((p) => texto.includes(p)).map((p) => `${ruta}: ${p}`),
  )
  expect(Object.keys(fuentes).length).toBeGreaterThan(20)
  expect(sueltos).toEqual([])
})
