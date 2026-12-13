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
 * no cabe; `basis-104` (416 px) le da el ancho: si la fila no alcanza, pasa a la
 * siguiente en vez de apretarse.
 */
export const COLUMNA_ARCHIVO = 'min-w-0 grow basis-104'

/**
 * Columna del archivo o del enlace junto a los botones: si no caben en la fila,
 * pasan a la de abajo juntos y los botones no se quedan solos. `basis-164`
 * (656 px) = los 416 px del campo + 16 px de hueco + los botones (≈ 214 px).
 */
export const FILA_ARCHIVO =
  'flex min-w-0 grow basis-164 flex-wrap items-start gap-4'

/**
 * Botones del panel. En escritorio un tramo vacío del alto de una etiqueta
 * (`before:h-lh`) los baja a la línea de los controles.
 */
export const ACCIONES =
  'flex gap-3 text-15 lg:flex-wrap lg:gap-y-2 lg:before:h-lh lg:before:basis-full'

/** Campo de texto; el borde cambia con el error. */
export const campo = (error: string) =>
  `h-12 w-full min-w-0 rounded-md bg-superficie px-4 text-15 text-texto ${foco} ${error ? 'border-2 border-peligro' : 'border border-borde-campo'}`
