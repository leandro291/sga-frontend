// Texto fijo de la portada del docente (RF-43): los anuncios no tienen tabla.
// Para cambiarlos, este es el único lugar. Las clases van completas para que
// Tailwind las genere; lo dorado es solo para «Ahora».
// «Notas de la Unidad 4» (celular): el plazo es texto fijo, como los anuncios.
export const PLAZO_NOTAS = 'Plazo: 18 dic'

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
    rotulo: 'Evaluación y notas',
    titulo: 'Plazo de notas de la Unidad 4',
    etiqueta: '18 de diciembre',
    fondo: 'bg-accion text-superficie',
    claseRotulo: 'text-accion-suave',
    claseEtiqueta: 'bg-superficie text-marino',
    claseIcono: 'stroke-sobre-marino-tenue',
    icono: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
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
