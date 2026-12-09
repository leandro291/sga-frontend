import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { useDialogo } from '../hooks/use-dialogo'
import {
  ALERTAS,
  CARPETAS,
  EJEMPLO_BUSCADOR,
  ETIQUETA_ROL,
  INICIO,
  iniciales,
  nombreCompleto,
  nombreCorto,
  type Persona,
  rolDe,
  ventanaDeRuta,
} from '../utils/catalogo'
import { abrir, anterior, cerrar } from '../utils/pestanas'
import { foco, Icono, TRAZOS } from './base'
import { CabeceraMovil } from './cabecera-movil'
import { MenuAplicacion, MenuMovil } from './menu-aplicacion'
import { PanelAlertas, PanelAyuda, PanelPerfil } from './paneles'
import { PestanasVentanas } from './pestanas-ventanas'

const botonClaro =
  'flex h-11 items-center rounded-md px-4.5 font-medium text-15 text-marino-2 aria-expanded:bg-accion-suave'

export function BarraSGA({
  persona,
  alCerrarSesion,
}: {
  persona: Persona
  alCerrarSesion: () => void
}) {
  const rol = rolDe(persona.roles)
  const carpetas = rol ? CARPETAS[rol] : []
  const alertas = rol ? ALERTAS[rol] : []
  const rolTexto = rol ? ETIQUETA_ROL[rol] : ''
  const ini = iniciales(persona)
  const nombre = nombreCorto(persona)

  const ruta = useLocation({ select: (l) => l.pathname })
  const navigate = useNavigate()
  const activa = ventanaDeRuta(carpetas, ruta)

  // Pestañas y alertas leídas viven aquí: se reinician al recargar (decisión 10).
  const [abiertas, setAbiertas] = useState([INICIO])
  const [leidas, setLeidas] = useState(false)
  const sinLeer = leidas ? 0 : alertas.length

  useEffect(() => {
    if (activa) setAbiertas((a) => abrir(a, activa))
  }, [activa])

  const cerrarPestana = (id: string) => {
    if (id === activa?.id) navigate({ to: anterior(abiertas, id).ruta })
    setAbiertas(cerrar(abiertas, id))
  }

  const menu = useDialogo()
  const menuMovil = useDialogo()
  const panelAlertas = useDialogo()
  const panelAyuda = useDialogo()
  const panelPerfil = useDialogo()
  const filtro = useRef<HTMLInputElement>(null)

  const abrirMenu = useCallback(() => {
    menu.abrir()
    filtro.current?.focus()
  }, [menu.abrir])

  // Ctrl K reemplaza el atajo del navegador, como dibuja el lienzo.
  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => {
      // Solo Ctrl K o Cmd K, sin repetir y fuera de campos (el filtro incluido).
      if (
        e.key?.toLowerCase() !== 'k' ||
        e.altKey ||
        e.shiftKey ||
        e.ctrlKey === e.metaKey ||
        e.repeat
      )
        return
      if (
        e.target instanceof Element &&
        e.target.closest('input, textarea, select, [contenteditable]')
      )
        return
      e.preventDefault()
      abrirMenu()
    }
    document.addEventListener('keydown', alTeclear)
    return () => document.removeEventListener('keydown', alTeclear)
  }, [abrirMenu])

  return (
    <>
      <header className="relative print:hidden">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-marino focus:px-4 focus:py-2.5 focus:font-semibold focus:text-15 focus:text-fondo focus:outline-2 focus:outline-resalte focus:outline-offset-2"
        >
          Saltar al contenido
        </a>

        <div className="max-lg:hidden">
          <div className="flex min-h-14.5 flex-wrap items-center gap-2 border-borde border-b bg-superficie px-7.5 py-2.5">
            <Link
              to="/"
              aria-label="SGA, ir al espacio de trabajo"
              className={cn(
                foco,
                'mr-1.5 flex items-center gap-2.5 pr-3.5 text-marino',
              )}
            >
              <span aria-hidden="true" className="grid grid-cols-3 gap-0.5">
                {[...'mmmmmrccc'].map((t, i) => (
                  <span
                    // biome-ignore lint/suspicious/noArrayIndexKey: cuadrícula fija.
                    key={i}
                    className={cn(
                      'size-1.5 rounded-xs',
                      t === 'm' && 'bg-marino',
                      t === 'r' && 'bg-resalte',
                      t === 'c' && 'border border-borde-campo',
                    )}
                  />
                ))}
              </span>
              <span className="font-bold text-20 tracking-tight">SGA</span>
            </Link>

            <button
              type="button"
              aria-expanded={menu.abierto}
              aria-controls="sga-menu"
              onClick={abrirMenu}
              className={cn(
                foco,
                'flex h-11 items-center gap-2.5 rounded-md border border-borde bg-superficie px-5.5 font-semibold text-15 text-marino aria-expanded:border-accion aria-expanded:bg-accion-suave',
              )}
            >
              <Icono d={TRAZOS.aplicacion} />
              Aplicación
              <Icono d={TRAZOS.abajo} tamano={12} grosor={2.5} />
            </button>

            <button
              type="button"
              aria-label="Ir a una ventana"
              aria-keyshortcuts="Control+K"
              aria-expanded={menu.abierto}
              aria-controls="sga-menu"
              onClick={abrirMenu}
              className={cn(
                foco,
                'ml-2 flex h-11 max-w-95 shrink grow basis-60 items-center gap-2.5 rounded-md border border-borde bg-fondo px-4.5 text-texto-2',
              )}
            >
              <Icono d={TRAZOS.buscar} tamano={16} />
              <span className="min-w-0 flex-1 truncate text-left text-15">
                {rol ? EJEMPLO_BUSCADOR[rol] : 'Ir a una ventana'}
              </span>
              <kbd className="rounded-sm border border-borde bg-superficie px-2.5 py-0.5 font-sans text-12">
                Ctrl K
              </kbd>
            </button>

            <span className="flex-1" />

            <button
              type="button"
              aria-label={`Alertas, ${sinLeer} sin leer`}
              aria-expanded={panelAlertas.abierto}
              aria-controls="sga-alertas"
              onClick={panelAlertas.abrir}
              className={cn(foco, botonClaro, 'gap-2')}
            >
              <Icono d={TRAZOS.campana} />
              Alertas
              <span
                aria-hidden="true"
                className={cn(
                  'h-5 min-w-5 rounded-full px-2.5 text-center font-semibold text-13 leading-5',
                  sinLeer ? 'bg-marino text-fondo' : 'bg-atenuado text-texto-2',
                )}
              >
                {sinLeer}
              </span>
            </button>

            <button
              type="button"
              aria-expanded={panelAyuda.abierto}
              aria-controls="sga-ayuda"
              onClick={panelAyuda.abrir}
              className={cn(foco, botonClaro, 'gap-1.5')}
            >
              Ayuda
              <Icono d={TRAZOS.abajo} tamano={12} grosor={2.5} />
            </button>

            <span aria-hidden="true" className="mx-2 h-8 w-px bg-borde" />

            <button
              type="button"
              aria-label={`Perfil: ${nombre}, ${rolTexto}`}
              aria-expanded={panelPerfil.abierto}
              aria-controls="sga-perfil"
              onClick={panelPerfil.abrir}
              className={cn(
                foco,
                'flex h-13 items-center gap-3.5 rounded-md px-3.5 text-left aria-expanded:bg-accion-suave',
              )}
            >
              <span className="flex h-9.5 w-8.5 items-center justify-center rounded-full bg-accion-suave font-semibold text-15 text-marino-2">
                {ini}
              </span>
              <span className="flex flex-col leading-tight">
                <span className="font-semibold text-15 text-texto">
                  {nombre}
                </span>
                <span className="text-13 text-texto-2">{rolTexto}</span>
              </span>
              <Icono
                d={TRAZOS.abajo}
                tamano={12}
                grosor={2.5}
                className="text-texto-2"
              />
            </button>

            <button
              type="button"
              aria-label="Cerrar sesión"
              onClick={alCerrarSesion}
              className={cn(
                foco,
                'flex h-11 w-10 items-center justify-center rounded-md text-texto-2',
              )}
            >
              <Icono d={TRAZOS.salir} />
            </button>
          </div>

          <PestanasVentanas
            abiertas={abiertas}
            activa={activa}
            alCerrar={cerrarPestana}
          />
        </div>

        <CabeceraMovil
          menu={menuMovil}
          alertas={panelAlertas}
          sinLeer={sinLeer}
          iniciales={ini}
          nombre={nombre}
        />
      </header>

      <MenuAplicacion
        dialogo={menu}
        carpetas={carpetas}
        columnas={rol === 'docente' ? 3 : 2}
        filtro={filtro}
        ejemplo={rol ? EJEMPLO_BUSCADOR[rol] : 'Ir a una ventana'}
      />
      <MenuMovil
        dialogo={menuMovil}
        carpetas={carpetas}
        nombre={nombreCompleto(persona)}
        iniciales={ini}
        rol={rolTexto}
        alCerrarSesion={alCerrarSesion}
      />
      <PanelAlertas
        dialogo={panelAlertas}
        alertas={alertas}
        leidas={leidas}
        alMarcarLeidas={() => setLeidas(true)}
      />
      <PanelAyuda dialogo={panelAyuda} ventana={activa ?? INICIO} />
      <PanelPerfil
        dialogo={panelPerfil}
        iniciales={ini}
        nombre={nombre}
        rol={rolTexto}
        correo={persona.correo}
        alCerrarSesion={alCerrarSesion}
      />
    </>
  )
}
