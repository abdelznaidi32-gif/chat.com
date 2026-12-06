# FPBA1 — Chat abierto

Aplicación web estática con salas públicas y mensajería en tiempo real mediante Supabase.

## Archivos
- `index.html`: estructura de la aplicación.
- `styles.css`: diseño adaptable a móvil y escritorio.
- `app.js`: cliente de Supabase, salas y mensajes en directo.

## Configuración de Supabase
1. En tu proyecto Supabase, abre **Project Settings → API**.
2. Copia el **Project URL** y la clave **publishable** (o la antigua **anon public**).
3. En `app.js`, sustituye `PEGA_AQUI_TU_PROJECT_URL` y `PEGA_AQUI_TU_PUBLISHABLE_O_ANON_KEY`.
4. Comprueba que la tabla `public.messages` existe y que Realtime está habilitado para ella.

No pongas nunca la clave `service_role` ni claves secretas en el navegador.

## Publicar con GitHub Pages
En GitHub abre **Settings → Pages**. En **Build and deployment**, elige **Deploy from a branch**, selecciona `main` y la carpeta `/ (root)`, y guarda. Cuando termine la publicación, GitHub mostrará la dirección del sitio.

## Alcance actual
Esta primera versión implementa salas públicas, nombre local de invitado, tema claro/oscuro y mensajes en tiempo real cuando Supabase está configurado. No incluye todavía autenticación real, salas privadas con código, perfiles con foto, audio, llamadas, DJONI AI ni herramientas de moderación. Las políticas anónimas de prueba no son adecuadas para una comunidad pública sin endurecer seguridad, límites y moderación.
