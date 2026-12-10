// Texto fijo de la portada del docente (RF-43): los anuncios no tienen tabla.
// Para cambiarlos, este es el único lugar. Las clases van completas para que
// Tailwind las genere.

// «Notas de la Unidad 4» (celular): el plazo es texto fijo, como los anuncios.
export const PLAZO_NOTAS = 'Plazo: 18 dic'

export const ANUNCIOS = [
  {
    rotulo: 'Registros académicos · Docentes',
    titulo: 'Registro de notas de la Unidad 4',
    etiqueta: 'Hasta el 18 de diciembre',
    fondo: 'bg-marino text-fondo',
    claseRotulo: 'text-sobre-marino-tenue',
    claseEtiqueta: 'bg-resalte text-marino',
    claseIcono: 'stroke-accion',
    icono: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  },
  {
    rotulo: 'Vicerrectorado académico',
    titulo: 'Capacitación: aula virtual para docentes',
    etiqueta: '10 de diciembre · 16:00 · Auditorio',
    fondo: 'bg-accion text-superficie',
    claseRotulo: 'text-accion-suave',
    claseEtiqueta: 'bg-superficie text-marino',
    claseIcono: 'stroke-sobre-marino-tenue',
    icono: 'M3 5h18v11H3zM8 20h8M12 16v4',
  },
  {
    rotulo: 'Calendario académico',
    titulo: 'Cierre del semestre 2026B',
    etiqueta: 'Fin de clases: 19 de diciembre',
    fondo: 'bg-dorado-suave text-marino',
    claseRotulo: 'text-dorado-texto',
    claseEtiqueta: 'bg-marino text-fondo',
    claseIcono: 'stroke-dorado',
    icono: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v6',
  },
]
