# feat: página pública de verificación de la constancia (3.4, front)

- **Fecha:** 2026-12-09
- **PR:** https://github.com/leandro291/sga-frontend/pull/19
- **Spec:** 2026-12-09-verificar-constancia.md

## Qué cambió
- Ruta pública `/verificar/$codigo` (`app/routes/verificar.$codigo.tsx`), fuera de `_auth` y sin `beforeLoad`: la ve cualquiera,
  con o sin sesión, sin `BarraSGA`. El QR del PDF de la 3.3 por fin resuelve a esta página (antes daba 404).
- Feature `constancias`: `useVerificacion` (`useQuery` + `fetchClient.GET('/api/v1/verificar/{codigo}')`, el código HTTP en
  `error.cause`, sin reintentos, sin `Authorization` si no hay sesión) y `VerificacionDocumento`, con cuatro estados: cargando,
  «Documento válido» (documento, titular con nombre completo, fecha y código), «Documento no válido» (`404`, sin reintento) y
  error de red o `5xx` con «Reintentar». El estado va en palabras e icono, dentro de una región `aria-live="polite"`.
- La fecha sale en hora de Lima (`Intl.DateTimeFormat` con `America/Lima`, 24 h: «3 de diciembre de 2026, 10:15») aunque el
  celular esté en otra zona. `es-PE` junta día y hora con «a las»; por eso son dos formatos unidos con coma.
- Compartidos: `IconoTono` (`components/icono-tono.tsx`) es el círculo con ✓/✕ que antes vivía dentro de `Aviso`; lo usan `Aviso` y la
  verificación, sin repetir el SVG. `Cargando` y `ErrorCarga` (`estados.tsx`) ganan la prop opcional `enTarjeta` (letra de 16 px y sin
  relleno propio); sin ella se ven igual que antes en el resto de pantallas.
- `<title>` «Verificación de documento · SGA» y `<meta name="robots" content="noindex">` desde el componente (React 19 los sube al `<head>`).
- Sin periodo en la página (el endpoint no cambia). `schema.d.ts` no cambió.
- `ARCHITECTURE.md`: la fila `constancias` anota la página pública y la sección de Clerk lista `/verificar/$codigo` junto a
  `/ingresar` y `/salud`.

## Por qué
Cierra la 3.4 (RF-32): quien escanea el QR de una constancia ve si es válida, de quién es y cuándo se emitió, sin iniciar sesión.

## Riesgo
Bajo. La página espera a Clerk (`app.tsx` no cambia): si su script falla o tarda, se ve «Cargando…». El QR usa `VERIFICAR_URL_BASE`
del back (por defecto `http://localhost:5173/verificar`): en producción debe apuntar al front desplegado. El nombre completo
es visible para quien tenga el código.
