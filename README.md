<img src="docs/logo.svg" alt="SGA" width="72" align="left">

# SGA · Interfaz web

Intranet académica para estudiantes y docentes: matrícula, horario, notas, asistencia y pagos, en español.
Es una SPA en React que consume la API de [sga-backend](https://github.com/leandro291/sga-backend).

**App publicada:** <https://sga.leandrorojas.tech> · **API:** [sga-backend](https://github.com/leandro291/sga-backend) · **Documentación:** [docs/](docs/)

<br clear="left">

![Espacio de trabajo del estudiante](docs/capturas/marco/inicio-estudiante.png)

Es un proyecto académico; las capturas y los ejemplos usan datos ficticios. El ingreso solo admite cuentas habilitadas. La API corre en el plan
gratuito de Render, así que la primera carga tras un rato sin uso puede tardar cerca de un minuto.

## Qué se puede hacer

**Estudiante** (10 ventanas)

- Armar la matrícula eligiendo sección y grupo, con la validación a la vista (requisitos, créditos, cruces de horario,
  cupos y deuda), y descargar la constancia en PDF con QR.
- Ver sus deudas y pagarlas con Stripe en modo prueba.
- Consultar cursos, horario (se puede imprimir y exportar a Excel), sílabo y material por semana.
- Seguir sus calificaciones por unidad con el promedio y la fórmula, y su asistencia con el porcentaje de faltas.
- Ver el avance del plan de estudios y su puesto en el orden de mérito, con reconocimiento en PDF para el podio.

**Docente** (6 ventanas)

- Ver sus clases de hoy y de la semana, y entrar desde ahí al registro de cada una.
- Registrar notas de la unidad vigente, editar la fórmula y exportar a Excel.
- Marcar la asistencia de cada sesión.
- Subir el sílabo y el material de clase, agregar enlaces o quitar archivos.

El ingreso es con [Clerk](https://clerk.com), con Google o con código y contraseña, y el rol decide el menú.
`/verificar/<código>` comprueba un documento emitido; es la página que abre el QR de la constancia.

Los anuncios, las alertas, los accesos directos y «Mi último trámite» son textos fijos de ejemplo. Las reglas de
negocio las aplica el backend.

## Capturas

**Matrícula**, con la validación en vivo:

![Matrícula](docs/capturas/marco/matricula.png)

**Programación horaria** del estudiante:

![Horario](docs/capturas/marco/horario.png)

**Calificaciones** por unidad:

![Calificaciones](docs/capturas/marco/calificaciones.png)

**Registro de notas** del docente, con la fórmula editable:

![Registro de notas](docs/capturas/marco/registro-notas.png)

**Material de clase**, por unidad y semana:

![Material de clase](docs/capturas/marco/docente-material.png)

### En tablet y celular

Las ventanas se reorganizan en pantallas chicas. Escritorio, tablet (768 px) y celular (390 px):

![Escritorio, tablet y celular](docs/capturas/marco/responsive.png)

<p>
<img src="docs/capturas/marco/celular-docente-inicio.png" alt="Inicio del docente en el celular" width="23%">
<img src="docs/capturas/marco/celular-docente-horario.png" alt="Horario del docente en el celular" width="23%">
<img src="docs/capturas/marco/celular-docente-material.png" alt="Material de clase en el celular" width="23%">
<img src="docs/capturas/marco/celular-inicio.png" alt="Inicio del estudiante en el celular" width="23%">
</p>

## Arquitectura

![Arquitectura de SGA](docs/arquitectura.jpg)

El frontend es una SPA en Vercel que habla con la API por REST (`/api/v1`) con el token de Clerk. La API verifica ese
token sin llamar a Clerk, aplica las reglas y guarda todo en PostgreSQL (Neon). Stripe cobra en su propia página y avisa
a la API con un webhook firmado; Cloudinary guarda los sílabos y el material. Cada cambio entra por un PR a `develop`,
pasa el CI y recién después llega a `main`, que despliega solo.

El código se importa en un solo sentido, `shared → features → app`, y Biome lo hace cumplir.

## Decisiones técnicas

| Decisión | Motivo |
|---|---|
| SPA con React y Vite, sin Next.js | Todo está tras un inicio de sesión, así que no hace falta SEO ni render en servidor. Se sirve como archivos estáticos |
| Tipos generados con `openapi-typescript` | El tipo de cada respuesta sale del OpenAPI de FastAPI: front y back comparten un solo contrato |
| Horario con una grilla propia, sin FullCalendar | FullCalendar no permite quitar los recesos y sumaría tres paquetes y un tema CSS |
| shadcn/ui con Tailwind v4 | Los componentes se copian al repo y los colores viven en tokens CSS, sin depender de una librería de interfaz |
| Biome, sin ESLint | Un solo programa para lint y formato, y para hacer cumplir los límites entre capas |
| Pruebas con MSW | Las 487 pruebas no necesitan backend ni Clerk, y toda petición sin simular hace fallar la prueba |

Más en [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Stack

React 19, TypeScript 5.9, Vite, Tailwind CSS v4 y shadcn/ui. TanStack Router, Query y Table, con Zod para validar.
Clerk para la sesión y `openapi-fetch` para hablar con la API. Pruebas con Vitest, Testing Library y MSW; lint y
formato con Biome. pnpm, Vercel y una imagen Docker opcional.

## Cómo correrlo

Necesitas Node 24, pnpm, el [backend](https://github.com/leandro291/sga-backend) en `http://localhost:8000` y una
aplicación de Clerk de desarrollo.

```bash
pnpm install
cp .env.example .env    # pon tu VITE_CLERK_PUBLISHABLE_KEY (pk_test_…)
pnpm dev                # http://localhost:5173
```

| Comando | Qué hace |
|---|---|
| `pnpm build` | comprueba tipos y compila a `dist/` |
| `pnpm lint` | Biome: lint, formato y límites entre capas |
| `pnpm typecheck` | TypeScript |
| `pnpm test` | pruebas con Vitest |
| `pnpm gen:api` | regenera los tipos de la API (con el backend encendido) |

Instalación completa, Clerk, Docker y despliegue: [docs/SETUP.md](docs/SETUP.md).

## Documentación

- [ARCHITECTURE](docs/ARCHITECTURE.md): capas, rutas, datos y sesión.
- [DESIGN-SYSTEM](docs/DESIGN-SYSTEM.md): colores, letra, espacios y clases.
- [SETUP](docs/SETUP.md): instalación, calidad, ramas y despliegue.
- [SYSTEM-DESIGN](https://github.com/leandro291/sga-backend/blob/develop/docs/SYSTEM-DESIGN.md): requisitos, reglas y flujos (en el backend).
- [changelog](changelog/): una entrada por cada cambio.

Hecho por [Leandro Rojas](https://github.com/leandro291) · [Licencia MIT](LICENSE)
