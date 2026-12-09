# feat: constancia de matrícula en PDF con QR (3.3, front)

- **Fecha:** 2026-12-09
- **PR:** https://github.com/leandro291/sga-frontend/pull/18
- **Spec:** 2026-12-09-constancia-matricula.md

## Qué cambió
- `schema.d.ts` regenerado con el back de la 3.3: `GET /api/v1/matricula/{periodo}/constancia` (`application/pdf`), que
  reemplaza a `/estudiante/constancia`; sirve a cualquier periodo con matrícula completada, también pasado o futuro.
- Feature nueva `constancias` (`git mv` desde `espacio-estudiante`): `useConstancia` (`useMutation` +
  `fetchClient.GET(..., { parseAs: 'blob' })`) ahora hace `mutate({ periodo, numero })` y devuelve `{ url, nombre }`; el
  `<iframe>` no puede mandar el token de Clerk, así que el PDF se pide con `fetch` y se entrega como URL `blob:`. Un `404`
  u otro error queda en `error.cause`.
- La portada recibe el botón por la prop `imprimir` (`EspacioEstudiante` → `MiMatricula`) que arma
  `app/routes/_auth/index.tsx`: una feature no importa de otra. El estilo de fila de la tarjeta pasa por `className`.
- `/matricula` (`app/routes/_auth/matricula.tsx`) importa `ImprimirConstancia` directo: con `estado === 'completado'` y
  `numero`, el botón va dentro de la franja marino (director, 9 dic, tras probar en el navegador): en escritorio, como hijo
  de `BandaVentana` (extremo derecho, junto al título y el chip «Completada»; `BandaVentana` no cambia); en el celular, de
  ancho completo (44 px) en una fila `bg-marino` bajo `BarraTitulo`. Estilo para fondo oscuro con tokens (borde
  `sobre-marino-tenue`, texto `fondo`, hover `fondo/10`, foco `fondo`). Son dos elementos (la banda y la barra son
  excluyentes por CSS, como los dos botones «Matricular»), pero comparten la misma mutación `constancia` y la misma región
  de avisos. Con borrador no aparece.
- Una sola región de avisos por pantalla: `ImprimirConstancia` ya no monta `<Avisos>`; recibe `constancia` (`useConstancia`,
  que crea la ruta) y exporta `AvisoConstancia`. `/matricula` lo pasa a `Matricular` por la prop `avisos` (cae en su región) y
  la portada lo pone en su propio `<Avisos>`. Prueba: con la matrícula completada hay una región «Avisos» y el error cae en ella.
- Botón «Imprimir constancia» (`imprimir-constancia.tsx`): solo con la matrícula completada; abre
  `VisorPDF` con el nombre `Constancia_Matricula_{periodo}_{numero}.pdf` y revoca la URL al cerrar. Mientras carga dice
  «Preparando…» (`aria-busy` y `aria-disabled`, el foco no se pierde); si falla, aviso «No se pudo abrir la constancia.
  Inténtalo de nuevo.» y el botón sigue disponible. En el celular de la portada es una fila de 44 px bajo el enlace de la matrícula.
- Fragmentos del lienzo (`espacio-estudiante.html` y `matricula.html`, el botón nuevo anotado como desviación) y
  `ARCHITECTURE.md` (feature `constancias`) al día.
- El nombre del archivo lo arma el front y no se lee de `Content-Disposition`: el navegador no deja leer ese encabezado
  entre orígenes (el back no lo expone en CORS).

## Límite conocido
- `text-15` se pierde en el botón: `cn` (paquete `cn`) lo toma por color y lo quita junto a `text-accion`, así que sale a
  16 px y no a 15 px. Afecta a todo `cn` (también `cabecera-movil.tsx`); `DESIGN-SYSTEM.md` prohíbe `text-[15px]`, así que se
  deja y queda para un arreglo general de `cn`.

## Por qué
Cierra la 3.3 en el front: el estudiante con la matrícula completada abre su constancia con cursos, horario, créditos y QR.

## Riesgo
Back y front deben publicarse juntos: el front llama a la ruta nueva y la vieja se borró en el back; si solo uno llegara a
`develop`, el botón daría error. Por lo demás, bajo. El QR del PDF lleva a `/verificar/{código}`, página que llega con la 3.4: hasta entonces da 404 en el
front, así que conviene mergear la 3.4 justo después. El botón «Imprimir constancia» cubre un ítem que había quedado fuera de la 2.1
(portada del estudiante). `MiMatricula` ya no usa `useMutation`: recibe `imprimir` y sus pruebas pasan uno de prueba.
