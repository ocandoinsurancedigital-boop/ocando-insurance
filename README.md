# Ocando Insurance

Web bilingüe y panel privado. Usa un repositorio privado en GitHub y un proyecto nuevo de Supabase para la agencia.

1. En Supabase abre SQL Editor y ejecuta database/setup.sql una vez en el proyecto nuevo.
2. En Authentication > Users crea el usuario administrador con correo y contraseña. Copia su UUID. En SQL Editor ejecuta la siguiente instrucción sustituyendo el UUID: `insert into public.oc_admins(user_id) values ('UUID-DEL-USUARIO');`. Solo una cuenta autorizada aquí puede leer expedientes. Desactiva el registro público de usuarios si solo crearás usuarios por invitación.
3. Sube los archivos y carpetas del proyecto a la raíz del repositorio, incluido vercel.json. No subas el ZIP ni contraseñas.
4. En Vercel importa el repositorio, selecciona Other, deja vacío el comando de compilación y usa public como directorio de salida. Configura SUPABASE_URL y SUPABASE_PUBLISHABLE_KEY con la URL del proyecto y su clave pública sb_publishable_. No uses la clave secreta. Despliega primero en un entorno de prueba.
5. Prueba un formulario por bandeja con datos ficticios. El formulario registra la solicitud antes de abrir WhatsApp. En /panel inicia sesión, agrega un asesor, asigna el caso, guarda fecha y nota, y verifica el historial después de recargar. Una recarga del panel requiere volver a iniciar sesión. Verifica también que una cuenta sin rol administrativo no pueda consultar las solicitudes. Confirma estos recorridos antes de conectar el dominio o recibir clientes reales.

## Archivos del diseño

- `public/index.html`: contenido y estructura (textos en español con su traducción en `data-en`).
- `public/styles.css`: todo el diseño (colores en `:root`, modo oscuro en `:root[data-theme=dark]`).
- `public/site.js`: intro animado, idioma, tema, efectos y envío de formularios.
- `public/assets/`: logo, fotos y favicon. Para cambiar una foto, reemplaza el archivo conservando el nombre.
- Fuentes (Geist e Instrument Serif) se cargan desde Google Fonts.
- La sección "Cómo funciona" es texto nuevo: revísalo y ajústalo a como trabaja la agencia.

## Cambios de diciembre 2026 (textos nuevos ES/EN)

- **Antes de publicar:** en Supabase > SQL Editor ejecuta `database/update-2026-12.sql` (una vez). Amplía el espacio de las respuestas de cada formulario; sin esto los formularios largos no se registran.
- `public/forms.js`: un formulario por servicio (campos comunes + preguntas propias). Para cambiar una pregunta o sus rangos, edita el bloque `SERVICES`.
- Aviso de Medicare (pie de página y formulario de Medicare): reemplaza `[número]` por las cifras reales. Búscalo en `index.html` y `forms.js`.
- `privacidad.html` y `terminos.html` son páginas provisionales: pega el texto legal aprobado.
- Las secciones "Nuestro equipo" y "Testimonios" están ocultas (`hidden` en `index.html`). Quita `hidden` cuando lleguen las fotos y los permisos firmados.
- El enlace "Administración" ya no aparece en el sitio público; el panel sigue en `/panel`.
