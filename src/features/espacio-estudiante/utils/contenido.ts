// Texto fijo de la portada (SYSTEM-DESIGN §1): anuncios, accesos y el último
// trámite no tienen tabla. Para cambiarlos, este es el único lugar.

// Las clases van completas para que Tailwind las genere. Diapositivas 1 y 3 sin
// dorado ni amarillo: la 3 usa `marino-2` (lo dorado es solo para «Ahora»).
export const ANUNCIOS = [
  {
    rotulo: 'Bienestar universitario · Comedor',
    titulo: 'Nuevo control de acceso con ticket QR',
    etiqueta: 'Desde el 3 de diciembre',
    fondo: 'bg-marino text-fondo',
    claseRotulo: 'text-sobre-marino-tenue',
    claseEtiqueta: 'bg-accion text-superficie',
    claseIcono: 'stroke-accion',
    icono:
      'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z',
  },
  {
    rotulo: 'Registros académicos',
    titulo: 'Matrícula 2027A',
    etiqueta: 'Del 15 al 26 de marzo de 2027',
    fondo: 'bg-accion text-superficie',
    claseRotulo: 'text-accion-suave',
    claseEtiqueta: 'bg-superficie text-marino',
    claseIcono: 'stroke-sobre-marino-tenue',
    icono: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h2M12 14h2M8 17h2M12 17h2',
  },
  {
    rotulo: 'Calendario académico',
    titulo: 'Cierre del semestre 2026B',
    etiqueta: 'Fin de clases: 19 de diciembre',
    fondo: 'bg-marino-2 text-fondo',
    claseRotulo: 'text-accion-suave',
    claseEtiqueta: 'bg-superficie text-marino',
    claseIcono: 'stroke-sobre-marino-tenue',
    icono: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v6',
  },
]

// Datos ficticios: `example.com` está reservado para ejemplos.
export const ACCESOS = [
  {
    titulo: 'Comedor universitario',
    url: 'https://example.com/comedor',
    icono:
      'M4 3v8a3 3 0 0 0 3 3v7M7 3v6M10 3v8a3 3 0 0 1-3 3M17 21V3c-2 1-3 4-3 8h3',
  },
  {
    titulo: 'Asistente DALIA',
    url: 'https://example.com/dalia',
    icono: 'M8 10h.01M16 10h.01M5 6h14v10H9l-4 4z',
  },
  {
    titulo: 'Aula virtual',
    url: 'https://example.com/aula-virtual',
    icono: 'M3 5h18v11H3zM8 20h8M12 16v4',
  },
  {
    titulo: 'Encuesta estudiantil',
    url: 'https://example.com/encuesta',
    icono: 'M9 4h6v3H9zM6 5h3M15 5h3v16H6V5M9 12l2 2 4-4',
  },
]

/** Un paso sin `fecha` está pendiente. */
export const TRAMITE = {
  titulo: 'Constancia de estudios',
  detalle: 'TA-1338412 · S/ 12.50 · Gestor URA - Trámites',
  pasos: [
    { paso: 'Enviado', fecha: '25 nov', hora: '10:12' },
    { paso: 'Pagado', fecha: '26 nov', hora: '09:05' },
    { paso: 'Recibido', fecha: '27 nov', hora: '11:40' },
    { paso: 'Finalizado' },
  ] as { paso: string; fecha?: string; hora?: string }[],
}
