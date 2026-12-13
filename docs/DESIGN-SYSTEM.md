# DESIGN-SYSTEM · sga-frontend

Tokens, fuente, espacios y reglas de contenido, y cómo se usan con Tailwind v4 y shadcn. Fuentes: el lienzo
«SGA · Rediseño visual» (claude.ai) y `src/index.css`. **`src/index.css` es la fuente de los valores**: aquí se
listan con su función; si difieren, manda el CSS y se corrige este documento. Estructura del código:
[ARCHITECTURE.md](ARCHITECTURE.md).

## Dirección

Identidad propia con azul cobalto y dorado de base, y aire para que la vista descanse (letra mayor y más espacio
que un panel de administración típico). Parte de la estructura del SGA actual, pero sin imitar a Openbravo
(`PRODUCT.md`). El lienzo dibuja escritorio (1440 px) y celular (390 px); el modo oscuro está pendiente.

## Tokens

### Color (`--color-*` en `@theme`)

| Grupo | Token | Valor | Para qué |
|---|---|---|---|
| Marca | `marino` | `#131e43` | barra, títulos |
| | `marino-2` | `#2442a8` | elemento activo, texto informativo |
| | `accion` | `#2f5be0` | acción principal y enlaces |
| | `accion-suave` | `#e9eeff` | chips, selección |
| | `resalte` | `#f2b705` | pestaña activa, «ahora», botón principal sobre la banda marino |
| | `dorado` | `#d2a646` | acento |
| | `dorado-suave` | `#fbf2dc` | fondo de acento |
| | `dorado-texto` | `#7a5a10` | texto sobre fondo dorado |
| Superficies | `fondo` | `#f6f7fb` | fondo de página y texto sobre marino |
| | `superficie` | `#ffffff` | tarjetas, diálogos, campos |
| | `atenuado` | `#eef0f7` | fondos secundarios |
| | `borde` | `#e0e4ee` | separadores y bordes de tarjeta |
| | `borde-campo` | `#858ea8` | borde de campos de formulario |
| Texto | `texto` | `#12182e` | texto principal |
| | `texto-2` | `#535c77` | texto secundario |
| | `sobre-marino-tenue` | `#aeb8de` | texto tenue sobre marino |
| Estados | `exito` | `#1d6b45` | confirmación |
| | `exito-suave` | `#e3f3ea` | fondo de éxito |
| | `aviso` | `#8a5300` | advertencia |
| | `aviso-suave` | `#fcefd9` | fondo de aviso |
| | `peligro` | `#b3261e` | error, acción destructiva, nota desaprobatoria |
| | `peligro-suave` | `#fce9e7` | fondo de error |
| Notas | `nota-aprobada` | `#0b5ed7` | nota aprobatoria |

El logo (`components/logo-sga.tsx`, «Baluarte» con «SGA») usa los colores de la universidad, solo de marca y sin token:
`#0064ae` y `#ffca00`; sobre marino, `fondo` y el mismo amarillo.

### Letra (`--text-*`) y espacio

| Token | Valor | Equivale a |
|---|---|---|
| `--text-12` | `0.75rem` | 12 px |
| `--text-13` | `0.8125rem` | 13 px |
| `--text-14` | `0.875rem` | 14 px (error de un campo) |
| `--text-15` | `0.9375rem` | 15 px |
| `--text-16` | `1rem` | 16 px |
| `--text-17` | `1.0625rem` | 17 px |
| `--text-18` | `1.125rem` | 18 px |
| `--text-20` | `1.25rem` | 20 px |
| `--text-22` | `1.375rem` | 22 px (título del menú Aplicación; anuncio en el celular) |
| `--text-26` | `1.625rem` | 26 px (cifras del resumen de «Deudas y pagos») |
| `--text-28` | `1.75rem` | 28 px (título de la portada del docente) |
| `--text-44` | `2.75rem` | 44 px (título del anuncio en escritorio) |
| `--spacing` | `0.25rem` | paso de 4 px: de él salen alturas, rellenos y márgenes |

Son nombres por valor, no por función, como en el lienzo. Se mantienen los tamaños por defecto de Tailwind, pero el
código propio no los usa.

## Fuente

Atkinson Hyperlegible Next, pesos 400 a 800, desde Google Fonts con `preconnect` (`index.html`). `--font-sans` la
declara. Sirve para toda la interfaz, títulos incluidos.

Mientras llega (o si no llega), se usa una **fuente de respaldo** definida en `src/index.css` sobre fuentes del
equipo (`local()`): Arial / Liberation Sans y, aparte, Roboto. Solo ajusta `size-adjust`; después cae a `system-ui`.
Con el texto de prueba en español, el ancho difiere menos de 2 % en los pesos 400 a 700; el 800 queda fuera (llega a
4 %). Las cifras dependen del texto: con otro pueden ser mayores y sumar una línea. Si cambia la fuente de la marca,
hay que volver a medir.

## Tamaños en escritorio

- **Escala al 80 %:** en escritorio con ratón (`min-width: 64rem` y `pointer: fine`) `:root` lleva `zoom: 0.8`
  (`--escala` en `src/index.css`): todo se ve como con el zoom del navegador al 80 %. Los tamaños de este documento son
  los de diseño; en pantalla miden 0,8. Celular, táctil e impresión no cambian. Los puntos de corte tampoco.
- **Alto de la ventana:** `zoom` no ajusta `vh`/`dvh`. Para llenar la pantalla usa `min-h-pantalla`
  (`--spacing-pantalla`), y en un `<dialog>` o elemento fijo, porcentajes (`h-full`, `max-h-[92%]`). Un `dvh` suelto
  solo vale en algo que no salga en escritorio (menú del celular).
- **Letra:** `text-12` a `text-22` (12, 13, 14, 15, 16, 17, 18, 20 y 22 px), más `text-26` en el resumen de «Deudas y pagos», `text-28` en la portada del docente y en la orden de pago (monto y código) y `text-44` en el anuncio de las portadas.
- **Controles y filas:** de 40, 44, 52 y 54 px: `h-10`, `h-11`, `h-13` y `h-13.5`. Rellenos y separaciones en
  números pares de píxeles.
- **Escala de `--spacing`:** el número de la clase multiplica 4 px: `h-11` = 44 px, `p-2.5` = 10 px. Tailwind v4
  acepta cualquier número, también medios pasos, porque genera `calc(var(--spacing) * n)` (comprobado con Context7
  y compilando `h-13.5` y `p-2.5`).
- `text-13` y los demás fijan solo `font-size`: el interlineado se pone aparte (`leading-*`).
- **Prohibido en el código propio** (fuera de `components/ui`): `text-sm` y similares, y valores sueltos
  (`text-[13px]`, `h-[44px]`).
- **Portada del estudiante** (`features/espacio-estudiante`): espacios solo de la escala 4·8·12·16·24·32 px y nada de
  letra bajo 13 px, aunque el lienzo traiga 14, 18, 22, 30 o 46 px. Dorado y amarillo (`resalte`, `dorado-suave`) solo en
  «Ahora»: el carrusel usa `marino`, `accion` y `marino-2`.
- **Paneles de «Agregar material» y del sílabo** (`components/material/clases.ts`): cada columna es etiqueta + control de 48 px + línea de error siempre montada; el panel usa `items-start` y desde `sm` los botones llevan arriba un relleno del alto de una etiqueta más 8 px (`sm:pt-[calc(1lh+--spacing(2))]`) para quedar en la línea de los controles; su fila (`FILA_ARCHIVO`, también en el sílabo) va sin separación vertical desde `sm` para que, al bajar, el relleno no deje un hueco de más. El campo de archivo mide `h-12` y su columna `w-104` (416 px): con menos, el navegador corta el texto nativo por el medio; si la fila no alcanza, archivo y botones pasan juntos a la fila de abajo.
- **Corte:** escritorio desde `lg` (64rem = 1024 px); debajo, celular. Las dos versiones de la barra están en el
  DOM y se ocultan con `max-lg:hidden` y `lg:hidden`.
- **Barra SGA:** fila superior de 58 px (`min-h-14.5`) y pestañas de 46 px (`h-11.5`) en escritorio; cabecera de
  56 px (`h-14`) en el celular, con controles de 44 px.

## Banda de ventana

Una sola tira marino por ventana: `BandaVentana` (escritorio) y `BarraTitulo` (celular) de `components/banda-ventana.tsx`.
Ninguna pantalla escribe clases dentro de ella (`banda-ventana.guardia.test.ts` lo vigila).

- **Alto:** la banda mide **60 px** (`min-h-15`, `py-2.5`, `px-8`) con o sin botones; el botón es de **40 px** (`h-10`,
  `px-4.5`, 15 px/600, `rounded-lg`) como en el lienzo. Solo existe desde `lg`, con mouse: la regla de 44 px sigue en
  el celular. La banda no se parte nunca (`flex-nowrap`): con un título largo este se recorta con «…» (`truncate`, nombre
  completo en `title`); los botones y el texto de apoyo no se encogen. Medido a 1024-1440 px: 60 px siempre.
- **Botones:** `BotonBanda` y `EnlaceBanda`, con `variante`: `contorno` (por defecto, borde `sobre-marino-tenue`,
  hover `bg-fondo/10`) o `resalte` (la acción principal de la pantalla: «Publicar», «Guardar asistencia», «Matricular»
  cuando se puede). Cada pantalla elige la variante según su estado; `aria-disabled` atenúa el texto y deja el foco.
  `aria-busy` (trabajando) pone el cursor de progreso; `aria-disabled` por regla deja la flecha.
  Foco: contorno de 2 px `fondo` con `outline-offset-2`. `clasesBotonBanda(variante)` es para quien pinta su botón
  (`ImprimirConstancia`). `TextoBanda` es el texto de apoyo (`dato` = cifra en negrita).
- **Título:** `titulo` y `contexto?` arman «Ventana · contexto» (periodo o, en el docente, sección); sin contexto, solo la
  ventana. Sin el nombre del alumno. `carpeta` es «Gestión Educativa» o «Carga académica» (tipada).
- **Celular:** `BarraTitulo` mide 56 px (`h-14`); `pie` pinta una fila bajo ella dentro de la misma tira
  (`px-4 pb-3`), con controles de 44 px.
- **Desviaciones del lienzo:** título de 20 px (la escala no tiene 19), celular en 56 px y «Sílabo y material» de
  `/cursos` en `contorno` (el lienzo lo dibuja con relleno blanco).

## En el celular y con el dedo

- **Campos a 16 px en táctil:** regla fuera de capas en `src/index.css` (`@media (pointer: coarse)`), que gana a
  `text-15`; con menos, iOS hace zoom al tocar. Cubre todo `input`, `select` y `textarea`: no hace falta ninguna clase.
- **Al presionar:** solo en táctil (`pointer: coarse`), los `button` bajan a `scale: 0.97` (160 ms), también por regla
  global; no los desactivados, los `aria-disabled="true"`, los `role="tab"` ni con «reducir movimiento». Con ratón no:
  el botón encogido puede salirse del puntero y perder el clic. Las marcas de asistencia, que son etiquetas, lo repiten
  con clases (`pointer-coarse:`). Los enlaces no.
- **Entrada de ventanas:** solo al abrir y solo con `motion-safe`; cierran al instante. `ENTRADA_HOJA` (sube desde
  abajo, 300 ms) y `ENTRADA_CONFIRMACION` (hoja en el celular, fundido y zoom de 200 ms en escritorio), en
  `src/utils/estilos.ts`. El visor de PDF solo hace fundido. No se animan tablas, pestañas ni rutas.
- **Globo (`Globo`):** aviso de éxito fijo arriba al centro (bajo la barra, como `Avisos`), 8 s y se cierra solo; se pausa con mouse encima o foco dentro; entrada con `motion-safe`. Reusa `Aviso`.
- **Carga:** `Cargando` fuera de una tarjeta ocupa el 60 % de `--spacing-pantalla` (excepción a la regla de valores sueltos) para
  que la página no se encoja al cambiar de sección o sesión.
- **Tablas:** `Tabla` no parte líneas; la celda de un nombre (curso, docente) sí, con `whitespace-normal` y un ancho
  mínimo (`min-w-64` curso, `min-w-40` persona). Prueba con `muestras/nombres-largos.html`.
- **Clic y manita:** una fila que elige algo es `Tabla` con `clicable` y su botón lleva `botonDeFila` (`utils/estilos.ts`): su `::after` cubre toda la fila y el foco la rodea. La manita sale de una sola regla en `@layer base` de `index.css` (botones, `summary`, `select`, casillas, radios, archivos y la `label` que envuelve uno, salvo `:disabled` o `[aria-disabled="true"]`); las utilidades `cursor-*` ganan, así que no hace falta `cursor-pointer` en cada componente.
- El `meta theme-color` de `index.html` es `marino`.

## Reglas de contenido

- Nota aprobatoria `nota-aprobada` (#0b5ed7) y desaprobatoria `peligro` (#b3261e), sin rótulos visibles pero con
  texto accesible (para lectores de pantalla). No hay token propio para la desaprobatoria: es `peligro`.
- Sin textos explicativos pequeños: solo datos, etiquetas, acciones y errores breves.
- Sin escudo ni nombre de la universidad.
- Las acciones principales siempre visibles, no escondidas en pestañas ni desplegables.
- Créditos solo como texto, sin gráficos ni cuadrículas.
- Accesibilidad: contraste AA en los pares de texto; objetivos táctiles de 44 px (el mínimo AA de WCAG 2.2 es
  24 px; el proyecto fija 44); todo se maneja con teclado; foco visible con `:focus-visible` (si se quita el
  contorno nativo, el reemplazo tiene contraste 3:1 y `outline-offset`).
  Única excepción de tamaño: los botones de la rejilla de sesiones de «Registro de Asistencia», 28 × 32 px como en
  el lienzo. Solo salen en escritorio, superan el mínimo AA (24 px) y las flechas anterior y siguiente, de 44 px de
  alto, llegan a las mismas sesiones.

## Con Tailwind v4 y shadcn

- Cada `--color-*` de `@theme` crea sus clases: `bg-marino`, `text-texto-2`, `border-borde`, `ring-accion`…
- shadcn usa variables propias definidas en `:root` de `src/index.css`, que apuntan a los tokens:

| shadcn | Token | shadcn | Token |
|---|---|---|---|
| `background` | `fondo` | `muted`, `secondary` | `atenuado` |
| `foreground`, `*-foreground` de card y popover y `secondary-foreground` | `texto` | `muted-foreground` | `texto-2` |
| `card`, `popover` | `superficie` | `accent` | `accion-suave` |
| `primary`, `ring` | `accion` | `accent-foreground` | `marino-2` |
| `primary-foreground` | `superficie` | `destructive` | `peligro` |
| `border` | `borde` | `input` | `borde-campo` |

- Los gráficos (`chart-*`) y la barra lateral (`sidebar-*`) siguen con los grises de shadcn.
- Sin modo oscuro: no hay bloque `.dark`.
- `src/index.css` excluye del escaneo de clases de Tailwind `docs/`, `changelog/` y `CLAUDE.md` (`@source not`): sus ejemplos de código no deben generar CSS.
- Los componentes de shadcn se añaden cuando una pantalla los usa (`pnpm dlx shadcn@latest add <componente>`);
  no se copian por adelantado.

## Regla de clases

- En el código propio, clases de función: `bg-accion`, `text-marino`.
- Las clases de shadcn (`bg-primary`…) solo dentro de `components/ui`, tal como las genera shadcn (más la capa `@layer base` de `src/index.css`, que genera shadcn).
- La conexión `--primary → accion` vive solo en `:root` de `src/index.css`.
- Nunca hexadecimales sueltos. Únicas excepciones: el rojo de la bandera del Perú (`#d91023`) en
  `features/auth/components/fondo-fortaleza.tsx` y los dos colores del logo (`#0064ae`, `#ffca00`) en
  `components/logo-sga.tsx`.
