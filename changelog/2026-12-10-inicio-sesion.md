# feat: inicio de sesión con Google o código y contraseña (front)

- **Fecha:** 2026-12-10
- **PR:** https://github.com/leandro291/sga-frontend/pull/28
- **Spec:** 2026-12-10-inicio-sesion.md

## Qué cambió
- `/ingresar` se ve como el lienzo: panel marino con los comunicados (texto fijo) y la mesa de ayuda; en el celular,
  cabecera, formulario y comunicados (`features/auth/components/portada-ingreso.tsx`).
- El formulario sigue siendo el de Clerk, con los colores y la letra del sistema, el título «Ingresar» y el campo
  «Código de estudiante o docente» (`features/auth/utils/apariencia-clerk.ts`). `src/index.css` declara la capa `clerk`.
- El logo pasa a `src/components/logo-sga.tsx` y lo usan la barra y el ingreso.
- Prueba nueva: con sesión, `/ingresar` termina en `/` con la portada de cada rol.

## Por qué
Tarjeta 1.1 (RF-01 y RF-02): estudiante y docente entran con Google o con su código y contraseña y llegan a su inicio.

## Riesgo
Google y el código con contraseña dependen de la configuración de Clerk (`SETUP.md` §6) y de correr `app.seed.clerk` en
el backend; sin eso, el formulario sigue pidiendo el correo. El director probó el ingreso con código y contraseña; el comando `app.seed.clerk` aún no se ha corrido contra Clerk.
