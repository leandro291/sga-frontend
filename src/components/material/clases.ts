import { foco } from '@/utils/estilos'

// Clases que repiten los botones, campos y paneles del material de clase.

export const BOTON = `rounded-md border border-borde-campo bg-superficie px-4 font-semibold text-15 text-texto ${foco}`

export const BOTON_PRINCIPAL = `rounded-md bg-accion px-6 font-semibold text-15 text-superficie disabled:bg-atenuado disabled:text-texto-2 ${foco}`

/**
 * Recuadro punteado de «Agregar material» y del sílabo. `items-start`: cada
 * columna es etiqueta + control + línea de error, así que etiquetas y controles
 * quedan a la misma altura aunque una columna muestre un error.
 */
export const PANEL =
  'flex flex-wrap items-start gap-4 rounded-lg border border-dorado border-dashed bg-dorado-suave p-4'

/**
 * Columna del archivo o del enlace. El texto nativo del input de archivo
 * («Seleccionar archivo Ningún archivo seleccionado») se corta por el medio si
 * no cabe; `w-104` (416 px) le da el ancho: si la fila no alcanza, pasa a la
 * siguiente en vez de apretarse.
 */
export const COLUMNA_ARCHIVO = 'w-104 min-w-0 grow'

/**
 * Columna del archivo o del enlace junto a los botones: si no caben en la fila,
 * pasan a la de abajo juntos y los botones no se quedan solos. Desde `sm` sin
 * separación vertical: si los botones bajan de fila, les basta su relleno.
 */
export const FILA_ARCHIVO =
  'flex min-w-0 grow flex-wrap items-start gap-4 sm:gap-y-0'

/**
 * Botones del panel. Desde `sm` (por debajo nunca caben al lado del archivo) el
 * relleno de arriba (alto de una etiqueta, `1lh`, más sus 8 px de separación)
 * los baja a la línea de los controles.
 */
export const ACCIONES = 'flex gap-3 text-15 sm:pt-[calc(1lh+--spacing(2))]'

/** Campo de texto; el borde cambia con el error. */
export const campo = (error: string) =>
  `h-12 w-full min-w-0 rounded-md bg-superficie px-4 text-15 text-texto ${foco} ${error ? 'border-2 border-peligro' : 'border border-borde-campo'}`
