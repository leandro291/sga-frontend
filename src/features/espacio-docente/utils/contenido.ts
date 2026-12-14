// Texto fijo de la portada del docente (RF-43): los anuncios no tienen tabla.
// Para cambiarlos, este es el único lugar. Las clases van completas para que
// Tailwind las genere.

// Sin fechas de notas ni de clases: esas salen del calendario académico.
export const ANUNCIOS = [
  {
    rotulo: 'Registros académicos · Docentes',
    titulo: 'Registro de notas',
    etiqueta: 'Publica la unidad para que el alumno la vea',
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
]
