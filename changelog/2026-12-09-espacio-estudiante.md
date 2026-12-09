# feat: espacio de trabajo del estudiante

- **Fecha:** 2026-12-09
- **PR:** https://github.com/leandro291/sga-frontend/pull/17
- **Spec:** 2026-12-09-espacio-estudiante-front.md

## Qué cambió
- `schema.d.ts` regenerado con el back de la 2.1: `GET /api/v1/estudiante/inicio` (`InicioEstudiante`).
- Feature `espacio-estudiante`: `useInicio()` (clave `['inicio-estudiante', userId]`, refresca al volver a la ventana) y la
  portada `/` del estudiante con 5 bloques: «Mis clases de hoy» (estado por clase dado por el back: «terminada», «Ahora ·
  termina a las HH:MM»), «Mi matrícula» (chip, filas, «Deudas: Al día / Pendiente» y el enlace a `/matricula`), «Anuncios
  académicos» (carrusel de 3, gira cada 6 s, con anterior, siguiente, pausa y puntos; en pausa con `prefers-reduced-motion`),
  «Accesos directos» (4 enlaces a `example.com` en otra pestaña) y «Mi último trámite» (texto fijo).
- La ruta `/` monta la portada solo si `rolDe(yo.roles)` es `estudiante`; el docente conserva el título y no pide el endpoint.
- `src/utils/fecha.ts`: `textoPlazo` pasa desde `matricula/utils/formato.ts` y suma `textoDia` y `textoDiaCorto`
  (el día de la semana se saca con `Date.UTC`, sin zona horaria).
- «Mi matrícula» dice «N elegidos» (en vez de «N matriculados») mientras la matrícula está en borrador.
- Tokens `--text-28` y `--text-44`; `testing/setup.ts` trae un `matchMedia` por defecto para jsdom.
- Se aparta del lienzo (anotado en `muestras/lienzo/espacio-estudiante.html`): sin barra lateral de recientes, sin
  «Imprimir constancia», deuda en una línea, sin dorado fuera de «Ahora», espacios y letra a la escala del sistema.
- `ARCHITECTURE.md` y `DESIGN-SYSTEM.md` al día.

## Por qué
La portada del estudiante dejó de ser un título: ve sus clases del día y su matrícula con datos reales (RF-12, RF-20,
RF-43, RF-45).

## Riesgo
Bajo. `textoPlazo` cambió de archivo (la matrícula lo importa de `@/utils/fecha`). «Ahora» usa el reloj real del back con
la fecha de `FECHA_DEMO`: de noche ninguna clase del jueves sale «Ahora». Falta verla con Clerk en un navegador real.
