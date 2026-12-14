import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { CARPETAS, INICIO, type Persona, type Rol } from '../utils/catalogo'
import { BarraSGA } from './barra-sga'

const ALEJANDRA: Persona = {
  persona_id: 1,
  nombres: 'Alejandra',
  apellido_paterno: 'Quispe',
  apellido_materno: 'Rojas',
  correo: 'alejandra.quispe@unac.edu.pe',
  roles: ['estudiante'],
}

// Router de memoria propio: una feature no importa el routeTree de app.
async function montar(
  roles = ['estudiante'],
  alCerrarSesion = vi.fn(),
  conDeuda = true,
) {
  const raiz = createRootRoute({
    component: () => (
      <BarraSGA
        persona={{ ...ALEJANDRA, roles }}
        alCerrarSesion={alCerrarSesion}
        conDeuda={conDeuda}
      />
    ),
  })
  const inicio = createRoute({ getParentRoute: () => raiz, path: '/' })
  const router = createRouter({
    routeTree: raiz.addChildren([inicio]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  await screen.findByRole('button', { name: 'Aplicación' })
}

function abrirMenu() {
  fireEvent.click(screen.getByRole('button', { name: 'Aplicación' }))
  return screen.getByRole('dialog', { name: 'Menú Aplicación' })
}

it('menú por rol', async () => {
  await montar(['estudiante'])
  let menu = abrirMenu()
  for (const c of [
    'Matrícula y pagos',
    'Mis clases',
    'Notas y asistencia',
    'Avance académico',
  ])
    expect(within(menu).getByRole('navigation', { name: c })).toBeVisible()
  expect(within(menu).queryByText('Carga académica')).toBeNull()

  cleanup()
  await montar(['docente'])
  menu = abrirMenu()
  for (const c of ['Carga académica', 'Evaluación y notas', 'Clase'])
    expect(within(menu).getByRole('navigation', { name: c })).toBeVisible()
  expect(within(menu).queryByText('Matrícula y pagos')).toBeNull()
})

it('menú: enlaces a las ventanas', async () => {
  await montar()
  const pestanas = screen.getByRole('navigation', { name: 'Ventanas abiertas' })
  expect(within(pestanas).getByRole('link')).toHaveTextContent(
    'Espacio de trabajo',
  )
  expect(within(pestanas).queryByRole('button')).toBeNull()

  const menu = abrirMenu()
  expect(within(menu).getByRole('link', { name: 'Matrícula' })).toHaveAttribute(
    'href',
    '/matricula',
  )
  expect(
    within(menu).getByRole('link', { name: 'Deudas y pagos' }),
  ).toHaveAttribute('href', '/deudas')
  expect(
    within(menu).getByRole('link', { name: 'Espacio de trabajo' }),
  ).toHaveAttribute('aria-current', 'page')
})

it.each<Rol>(['estudiante', 'docente'])(
  'sin buscador, el %s llega a todas sus ventanas desde los dos menús',
  async (rol) => {
    await montar([rol])
    const ventanas = [INICIO, ...CARPETAS[rol].flatMap((c) => c.ventanas)]
    for (const boton of ['Aplicación', 'Menú Aplicación']) {
      fireEvent.click(screen.getByRole('button', { name: boton }))
      const menu = screen.getByRole('dialog', { name: 'Menú Aplicación' })
      for (const v of ventanas)
        expect(
          within(menu).getByRole('link', { name: v.titulo }),
        ).toHaveAttribute('href', v.ruta)
      menu.removeAttribute('open')
    }
    expect(screen.queryByRole('searchbox')).toBeNull()
    expect(
      screen.queryByRole('button', { name: 'Ir a una ventana' }),
    ).toBeNull()
  },
)

it('alertas fijas', async () => {
  await montar(['docente'])
  expect(
    screen.getAllByRole('button', { name: 'Alertas, 0 sin leer' }),
  ).toHaveLength(2)

  cleanup()
  await montar(['estudiante'])
  fireEvent.click(
    screen.getAllByRole('button', { name: 'Alertas, 1 sin leer' })[0],
  )
  const panel = screen.getByRole('dialog', { name: 'Alertas' })
  expect(within(panel).getAllByRole('listitem')).toHaveLength(1)
  expect(
    within(panel).getByRole('link', { name: /Pago pendiente/ }),
  ).toHaveAttribute('href', '/deudas')
  fireEvent.click(
    within(panel).getByRole('button', { name: 'Marcar como leídas' }),
  )
  expect(
    screen.getAllByRole('button', { name: 'Alertas, 0 sin leer' }),
  ).toHaveLength(2)
})

it('sin deuda no hay alerta de pago pendiente', async () => {
  await montar(['estudiante'], vi.fn(), false)
  fireEvent.click(
    screen.getAllByRole('button', { name: 'Alertas, 0 sin leer' })[0],
  )
  expect(screen.queryByRole('link', { name: /Pago pendiente/ })).toBeNull()
})

it('perfil y salida', async () => {
  const salir = vi.fn()
  await montar(['estudiante'], salir)
  const perfil = screen.getByRole('button', {
    name: 'Perfil: Alejandra Quispe, Alumno',
  })
  expect(perfil).toHaveTextContent('AQ')
  expect(perfil).toHaveTextContent('Alejandra Quispe')
  expect(perfil).toHaveTextContent('Alumno')

  fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }))
  fireEvent.click(perfil)
  const panel = screen.getByRole('dialog', { name: 'Perfil' })
  expect(panel).toHaveTextContent('alejandra.quispe@unac.edu.pe')
  fireEvent.click(within(panel).getByRole('button', { name: 'Cerrar sesión' }))
  expect(salir).toHaveBeenCalledTimes(2)
})

it('menú del celular', async () => {
  await montar()
  fireEvent.click(screen.getByRole('button', { name: 'Menú Aplicación' }))
  const menu = screen.getByRole('dialog', { name: 'Menú Aplicación' })
  expect(menu).toHaveTextContent('Alejandra Quispe Rojas')
  expect(menu).toHaveTextContent('Alumno')
  expect(
    within(menu).getByRole('button', { name: 'Cerrar sesión' }),
  ).toBeVisible()
})

it('cabecera del celular: el logo lleva al inicio', async () => {
  await montar()
  // La barra de escritorio y la del celular están las dos en el DOM.
  const enlace = screen.getByRole('link', { name: 'SGA' })
  expect(enlace).toHaveAttribute('href', '/')
  expect(enlace).toHaveClass('h-11')
  expect(enlace.querySelector('svg')).toHaveClass('w-26', 'lg:w-30')
})

it('panel con Cerrar primero', async () => {
  await montar()
  fireEvent.click(
    screen.getByRole('button', { name: 'Perfil: Alejandra Quispe, Alumno' }),
  )
  const panel = screen.getByRole('dialog', { name: 'Perfil' })
  const cerrar = within(panel).getByRole('button', { name: 'Cerrar Perfil' })
  expect(cerrar).toHaveFocus()
  fireEvent.click(cerrar)
  expect(panel).not.toHaveAttribute('open')
})
