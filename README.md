<div align="center">

<img src="docs/logo.svg" alt="Logo de SGA" width="88">

<h1>SGA</h1>

<p><b>Intranet académica para estudiantes y docentes</b><br>
Matrícula, horario, notas, asistencia y pagos en una sola aplicación web, en español.</p>

[![App publicada](https://img.shields.io/badge/app-sga.leandrorojas.tech-0064ae?style=flat-square)](https://sga.leandrorojas.tech)
[![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-555?style=flat-square)](LICENSE)

[Ver la app](https://sga.leandrorojas.tech) · [API (sga-backend)](https://github.com/leandro291/sga-backend) · [Documentación](docs/)

<br>

<img src="docs/capturas/marco/inicio-estudiante.png" alt="Espacio de trabajo del estudiante" width="100%">

</div>

## Contenido

- [Funcionalidades](#funcionalidades)
- [Capturas](#capturas)
- [Arquitectura](#arquitectura)
- [Stack](#stack)
- [Decisiones técnicas](#decisiones-técnicas)
- [Instalación](#instalación)
- [Documentación](#documentación)

## Funcionalidades

<table>
<tr>
<th width="50%">Estudiante · 10 ventanas</th>
<th width="50%">Docente · 6 ventanas</th>
</tr>
<tr>
<td valign="top">

- **Matrícula** con validación en vivo de requisitos, créditos, cruces de horario, cupos y deuda
- **Constancia en PDF** con un QR verificable
- **Deudas y pagos** con Stripe (modo prueba)
- **Horario** semanal, imprimible y exportable a Excel
- **Calificaciones** por unidad, con el promedio y la fórmula
- **Asistencia** con el porcentaje de faltas
- **Plan académico** y **orden de mérito**, con reconocimiento en PDF

</td>
<td valign="top">

- **Clases de hoy** y de la semana, con acceso directo a cada registro
- **Registro de notas** de la unidad vigente, con fórmula editable
- **Exportación a Excel** de las notas
- **Asistencia** por sesión
- **Sílabo y material de clase** por semana: archivos y enlaces
- **Lista de alumnos** con notas y asistencia por sección

</td>
</tr>
</table>

El ingreso es con [Clerk](https://clerk.com), con Google o con código y contraseña, y el rol decide el menú. La página
pública `/verificar/<código>` es la que abre el QR de la constancia.

## Capturas

<table>
<tr>
<td width="50%"><img src="docs/capturas/marco/matricula.png" alt="Matrícula"></td>
<td width="50%"><img src="docs/capturas/marco/horario.png" alt="Programación horaria"></td>
</tr>
<tr>
<td align="center"><sub><b>Matrícula</b> con la validación en vivo</sub></td>
<td align="center"><sub><b>Programación horaria</b> del estudiante</sub></td>
</tr>
<tr>
<td><img src="docs/capturas/marco/calificaciones.png" alt="Calificaciones"></td>
<td><img src="docs/capturas/marco/registro-notas.png" alt="Registro de notas"></td>
</tr>
<tr>
<td align="center"><sub><b>Calificaciones</b> por unidad</sub></td>
<td align="center"><sub><b>Registro de notas</b> del docente</sub></td>
</tr>
<tr>
<td><img src="docs/capturas/marco/docente-material.png" alt="Material de clase"></td>
<td><img src="docs/capturas/marco/ingreso.png" alt="Ingreso"></td>
</tr>
<tr>
<td align="center"><sub><b>Material de clase</b> por unidad y semana</sub></td>
<td align="center"><sub><b>Ingreso</b> con Google o con código</sub></td>
</tr>
</table>

### Escritorio, tablet y celular

<img src="docs/capturas/marco/responsive.png" alt="La misma pantalla en escritorio, tablet y celular" width="100%">

<p align="center">
<img src="docs/capturas/marco/celular-docente-inicio.png" alt="Inicio del docente en el celular" width="24%">
<img src="docs/capturas/marco/celular-docente-horario.png" alt="Horario del docente en el celular" width="24%">
<img src="docs/capturas/marco/celular-docente-material.png" alt="Material de clase en el celular" width="24%">
<img src="docs/capturas/marco/celular-inicio.png" alt="Inicio del estudiante en el celular" width="24%">
</p>

Las capturas usan los datos de demostración, que son ficticios.

## Arquitectura

<img src="docs/arquitectura.jpg" alt="Arquitectura de SGA" width="100%">

| Pieza | Qué hace |
|---|---|
| Frontend (este repo) | SPA en React servida desde Vercel. Habla con la API por REST (`/api/v1`) con el token de Clerk |
| [API](https://github.com/leandro291/sga-backend) | FastAPI en Render. Verifica el token, aplica las reglas y guarda en PostgreSQL (Neon) |
| Clerk | Inicio de sesión con Google o con código y contraseña |
| Stripe | Cobra en su propia página y avisa a la API con un webhook firmado |
| Cloudinary | Guarda los sílabos y el material de clase |

El código se importa en un solo sentido, `shared → features → app`, y Biome hace cumplir esos límites.

## Stack

| Área | Tecnologías |
|---|---|
| Interfaz | React 19, TypeScript 5.9, Tailwind CSS v4, shadcn/ui |
| Rutas y datos | TanStack Router, Query y Table, Zod |
| API | `openapi-fetch` con tipos generados desde el OpenAPI del backend |
| Sesión | Clerk |
| Pruebas | Vitest, Testing Library y MSW (487 pruebas) |
| Calidad | Biome para lint, formato y límites entre capas |
| Construcción | Vite, pnpm, Vercel y una imagen Docker opcional |

## Decisiones técnicas

| Decisión | Motivo |
|---|---|
| SPA con React y Vite, sin Next.js | Todo está tras un inicio de sesión: no hace falta SEO ni render en servidor |
| Tipos generados con `openapi-typescript` | Front y back comparten un solo contrato, el OpenAPI de FastAPI |
| Grilla de horario propia, sin FullCalendar | FullCalendar no permite quitar los recesos y sumaría tres paquetes |
| shadcn/ui con Tailwind v4 | Los componentes viven en el repo y los colores en tokens CSS |
| Biome, sin ESLint | Un solo programa para lint, formato y límites entre capas |
| MSW en las pruebas | No necesitan backend ni Clerk, y toda petición sin simular falla la prueba |

Más en [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Instalación

Requisitos: Node 24, pnpm, el [backend](https://github.com/leandro291/sga-backend#instalación) en
`http://localhost:8000` y una aplicación de Clerk de desarrollo.

```bash
pnpm install
cp .env.example .env    # pon tu VITE_CLERK_PUBLISHABLE_KEY (pk_test_…)
pnpm dev                # http://localhost:5173
```

| Comando | Qué hace |
|---|---|
| `pnpm build` | Comprueba tipos y compila a `dist/` |
| `pnpm lint` | Biome: lint, formato y límites entre capas |
| `pnpm typecheck` | TypeScript |
| `pnpm test` | Pruebas con Vitest |
| `pnpm gen:api` | Regenera los tipos de la API (con el backend encendido) |

Configuración de Clerk, Docker y despliegue en [docs/SETUP.md](docs/SETUP.md).

## Documentación

| Documento | Contenido |
|---|---|
| [ARCHITECTURE](docs/ARCHITECTURE.md) | Capas, rutas, datos y sesión |
| [DESIGN-SYSTEM](docs/DESIGN-SYSTEM.md) | Colores, tipografía, espacios y clases |
| [SETUP](docs/SETUP.md) | Instalación, calidad, ramas y despliegue |
| [SYSTEM-DESIGN](https://github.com/leandro291/sga-backend/blob/develop/docs/SYSTEM-DESIGN.md) | Requisitos, reglas y flujos (en el backend) |
| [changelog](changelog/) | Una entrada por cada cambio |

## Licencia

[MIT](LICENSE) · Hecho por [Leandro Rojas](https://github.com/leandro291). Es un proyecto académico; la app publicada
corre en planes gratuitos y la primera carga tras un rato sin uso puede tardar cerca de un minuto.
