# feat: el ingreso pide código y contraseña a la vez, con formulario propio

- **Fecha:** 2026-12-13
- **PR:** https://github.com/leandro291/sga-frontend/pull/43
- **Spec:** `docs/specs/2026-12-13-ingreso-propio-front.md` (carpeta `Proyecto-SGA/`)

## Qué cambió
- `/ingresar` deja `<SignIn />`: formulario propio sobre `useSignIn()`, con mostrar/ocultar contraseña, recuperación de
  contraseña, código al correo para equipo nuevo y entrada con Google (vuelta en `/ingresar/vuelta`).
- Errores de Clerk en español, por su código. Ninguno dice si una cuenta existe.
- Se quita la entrada con código al correo sin contraseña (decisión 2).
- Se borran `apariencia-clerk.ts`, la capa `clerk` del CSS y `@clerk/localizations`.

## Por qué
El código y la contraseña deben verse juntos desde el principio; Clerk pedía la contraseña en un segundo paso.

## Riesgo
Es autenticación y los estados de Clerk (verificación, contraseña nueva, tarea pendiente, vuelta de Google) solo están
probados con un Clerk simulado hasta la revisión a mano. La respuesta de la API de Clerk sigue distinguiendo en la
pestaña de red una cuenta inexistente; se corta activando «user enumeration protection» en el Dashboard.

Una cuenta sin contraseña no puede entrar con su código ni ponerse una desde «¿Olvidaste tu contraseña?». Decisión del
director: toda cuenta debe tener usuario y contraseña (las de demo ya la tienen, con `app.seed.clerk`). La invitación
(tarjeta 1.2) tendrá que exigir contraseña.
