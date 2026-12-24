# Tarjeta de Regalo de Navidad

Página estática interactiva con un paquete de regalo que, al hacer clic o tocarlo, se abre con animación y confeti dorado para revelar la tarjeta de regalo.

## Estructura
- `index.html`: página principal (incluye meta tags Open Graph sin revelar la imagen de la tarjeta en la vista previa al compartir el link).
- `styles.css`: estilos, animaciones del paquete y diseño responsivo para móvil y escritorio.
- `script.js`: secuencia de apertura, nieve/destellos ambientales, explosión de confeti y efecto 3D sutil.
- `assets/tarjeta-regalo.jpg`: imagen original de la tarjeta de regalo.
- `.nojekyll`: permite servir el sitio directamente desde GitHub Pages.

## Publicar en GitHub Pages
1. Crea un repositorio público en GitHub (por ejemplo `regalo-navidad`).
2. Sube el contenido de esta carpeta a la rama `main`.
3. En **Settings → Pages**, elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`.
4. Tu link quedará en `https://<tu-usuario>.github.io/<nombre-repo>/`.
