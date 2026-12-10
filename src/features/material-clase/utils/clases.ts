// Clases que repiten los botones, campos y paneles de la feature.

export const FOCO =
  'focus-visible:outline-2 focus-visible:outline-accion focus-visible:outline-offset-2'

export const BOTON = `rounded-md border border-borde-campo bg-superficie px-4 font-semibold text-15 text-texto ${FOCO}`

export const BOTON_PRINCIPAL = `rounded-md bg-accion px-6 font-semibold text-15 text-superficie disabled:bg-atenuado disabled:text-texto-2 ${FOCO}`

/** Recuadro punteado de «Agregar material» y del sílabo. */
export const PANEL =
  'flex flex-wrap items-end gap-4 rounded-lg border border-dorado border-dashed bg-dorado-suave p-4'

/** Campo de texto; el borde cambia con el error. */
export const campo = (error: string) =>
  `h-12 w-full min-w-0 rounded-md bg-superficie px-4 text-15 text-texto ${FOCO} ${error ? 'border-2 border-peligro' : 'border border-borde-campo'}`
