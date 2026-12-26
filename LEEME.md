# Web pública de Aloha3D Gifts

Sitio estático (HTML, CSS y JavaScript, sin servidor ni costos). Funciona en GitHub Pages gratis.

## Archivos

| Archivo | Qué tiene |
|---|---|
| `index.html` | La página con todas las secciones |
| `css/estilos.css` | Colores y diseño (negro, naranja y blanco) |
| `js/config.js` | **Tu número de WhatsApp, links de redes, zona y horario** |
| `js/datos.js` | **Productos, trabajos realizados, galería y preguntas frecuentes** |
| `js/app.js` | La lógica (no hace falta tocarlo) |
| `cargar.html`, `js/cargar.js` | Página privada para cargar productos, trabajos realizados y fotos de la galería |
| `google/codigo.gs` | Código que va en Google Apps Script y guarda lo cargado (**sin la clave real**) |
| `img/logo.jpg` | Tu logo original, sin modificar |

## Catálogo desde Google Drive (recomendado)

La web puede leer productos, trabajos, galería y preguntas desde una planilla de Google Sheets, con las fotos en Drive:

1. Subí `planilla-catalogo-aloha3d.xlsx` a Drive y guardala como Hojas de cálculo de Google.
2. Compartila como "Cualquier persona con el enlace: Lector" (y también la carpeta de fotos).
3. Pegá el link de la planilla en `planilla:` dentro de `js/config.js`.
4. En la columna `foto` pegá el link de Compartir de cada foto de Drive.

Si la planilla está vacía o no se puede leer, la web usa el contenido de `js/datos.js`.

## Para cargar tus datos reales

1. En `js/config.js` poné tu número de WhatsApp (ej. `5491123456789`), los links de Instagram, TikTok y Facebook, tu zona y horario, y cambiá `modoEjemplo` a `false`.
2. En `js/datos.js` reemplazá los productos de ejemplo por los tuyos. Si un producto tiene precio, poné el número (`precio: 8500`); si no, dejá `null` y aparece "Precio a consultar".
3. Subí tus fotos a `img/productos/` y `img/galeria/`, y poné la ruta en `foto: "img/productos/llavero.jpg"`.

## Para publicarla en GitHub Pages (gratis)

1. Crear un repositorio en GitHub (por ejemplo `aloha3d-web`).
2. Subir todo el contenido de esta carpeta `web/`.
3. En el repositorio: Settings → Pages → Source: "Deploy from a branch", rama `main`, carpeta `/ (root)`.
4. En un par de minutos queda en `https://TU-USUARIO.github.io/aloha3d-web/`.

## Cómo funciona el WhatsApp

Los botones abren `wa.me` con un mensaje ya escrito (consulta general, producto puntual o la idea del formulario de diseños personalizados). Es el método oficial y gratuito de WhatsApp; no hace falta ninguna API.
