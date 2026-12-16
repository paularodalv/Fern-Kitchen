# Dulce Recetario

Base de un **recetario digital personal** 100 % estática: HTML5, CSS3 y JavaScript moderno, empaquetado con [Vite](https://vite.dev/). No tiene backend, base de datos, cuentas ni peticiones a servicios externos en tiempo de ejecución; se puede alojar gratis en cualquier hosting de sitios estáticos.

Estética pastel (fresa, melocotón, crema y chocolate), tipografía redondeada, ilustraciones e iconos SVG propios y diseño adaptable a escritorio, tablet y móvil.

---

## Puesta en marcha

Requisitos: Node.js 20 o superior (probado con Node 24) y npm.

```bash
npm install             # instala Vite (única dependencia, solo de desarrollo)
npm run dev             # servidor de desarrollo con recarga en caliente (http://localhost:5173)
npm run validate:recipes # valida JSON, campos, duplicados e imágenes del catálogo
npm run build           # valida las recetas y genera la web lista para publicar en dist/
npm run preview         # sirve dist/ localmente para comprobar el resultado final
```

`dist/` contiene únicamente archivos estáticos (HTML, CSS, JS, fuentes, SVG e imágenes). No necesita Node ni configuración especial en el servidor.

---

## Qué incluye

- **Cabecera fija** con logotipo, menú (`Inicio`, `Categorías`, `Todas las recetas`, `Favoritos` y `Sobre mí`), buscador en escritorio y **menú desplegable en móvil/tablet** con buscador propio y contador de favoritos.
- **Portada** con hero rosa pastel ilustrado y decorado (estrellas, fresas, tarta, cupcake, varillas…), estadísticas, **10 categorías dinámicas** con su conteo de recetas, **recetas destacadas** y sección «Sobre mí».
- **Categorías**: Dulce, Salado, Siropes, Salsas, Cafés, Bebidas, Masas, Cremas y rellenos, Desayunos y Otros. Cada tarjeta muestra nombre, ilustración, descripción, número de recetas y enlace a sus recetas.
- **11 recetas de ejemplo** repartidas entre todas las categorías; 4 están marcadas como destacadas. Sirven como ejemplos reales de dulce, salado, sirope, salsa y café.
- **Sistema de datos de recetas**: cada receta es un JSON independiente en `src/data/recipes/` con `id`, `slug`, nombre, descripción, categoría, subcategoría, fotografía principal, galería, tiempos, raciones, valoración opcional, precio orientativo, ingredientes con cantidades/unidades/foto, pasos con foto opcional, consejos, observaciones, conservación, alérgenos, utensilios, etiquetas, fecha de creación y destacada. Incluye plantilla reutilizable (`src/data/_plantilla-receta.json`), esquema y validación compartida (`src/js/recipe-schema.js`), imagen predeterminada (`public/images/recipes/default.svg`) y guía paso a paso en [`GUIA-RECETAS.md`](GUIA-RECETAS.md).
- **Buscador en directo** por nombre, descripción, categoría, subcategoría, etiquetas, ingredientes y títulos de pasos (insensible a mayúsculas y tildes), sincronizado entre cabecera, menú móvil y sección de recetas. En la portada filtra al escribir y refleja el término en la URL (`?q=`); desde otras páginas navega a `#/recetas?q=…`. Incluye contador de resultados y estado «sin resultados».
- **Favoritos funcionales sin servidor**: el corazón de cada tarjeta guarda la receta en `localStorage` (clave `dulce-recetario:favoritos`), actualiza el contador de la cabecera y tiene página propia en `#/favoritos`, con estado vacío.
- **Filtro por categoría desde la URL** (`#/recetas?categoria=dulce`), con título de pestaña y estado vacío propios.
- **Ficha de receta individual reutilizable** (`#/receta/:slug`), generada automáticamente desde el JSON de cada receta: cabecera melocotón con botón circular de volver y favorito, ilustración principal grande (con imagen predeterminada si falta o falla la foto), categoría y subcategoría, valoración, tiempo total, preparación, cocción y precio aproximado; selector de raciones con botones −/+ que recalcula las cantidades de los ingredientes y conserva la cantidad original como referencia; ingredientes en tarjetas con imagen opcional; galería opcional de fotografías; elaboración numerada con fotografía opcional por paso; información adicional (consejos, observaciones, conservación, alérgenos, utensilios y notas personales); fecha de creación; y acciones para favoritos, imprimir, compartir con la función nativa del navegador (con copia del enlace como alternativa) y volver al inicio. Los apartados opcionales vacíos se ocultan y los estilos de impresión son limpios.
- **Menú móvil** accesible (se cierra con Escape, al pulsar fuera, al navegar, al enviar el buscador y en `hashchange`) y **página 404** con mensaje específico si la receta no existe.
- **Accesibilidad**: enlace «Saltar al contenido», foco visible, `aria-expanded`, `aria-current`, `aria-pressed` en favoritos, `aria-live` en el contador, foco gestionado al cambiar de ruta y `prefers-reduced-motion` respetado.
- **Rendimiento**: fuentes locales variables, iconos SVG incrustados en el HTML, imágenes con `loading="lazy"` y `decoding="async"`, `fetchpriority="high"` en la imagen principal.

---

## Estructura del proyecto

```text
recetario-dulce/
├─ index.html                  # Plantilla HTML única (contenedor #app y skip-link)
├─ vite.config.js              # base: './' y carpeta de salida dist/
├─ package.json
├─ GUIA-RECETAS.md             # Guía paso a paso para añadir recetas y fotografías
├─ scripts/
│  └─ validate-recipes.mjs     # Validación del catálogo (npm run validate:recipes)
├─ public/                     # Se copia tal cual a dist/
│  ├─ favicon.svg
│  └─ images/
│     ├─ recipes/              # Fotos principales, galería, pasos y default.svg
│     └─ ingredients/          # Imágenes opcionales de los ingredientes
└─ src/
   ├─ main.js                  # Arranque, header/footer, rutas y render
   ├─ assets/
   │  ├─ fonts/                # Baloo 2 y Nunito (woff2 variable + licencias OFL)
   │  ├─ icons/                # Iconos SVG (interfaz, categorías, ingredientes)
   │  └─ illustrations/        # Ilustraciones decorativas SVG
   ├─ components/              # Plantillas reutilizables: header, footer, tarjetas
   ├─ data/
   │  ├─ site.json             # Textos de marca, hero, sección «El recetario», footer
   │  ├─ categories.json       # Categorías
   │  ├─ _plantilla-receta.json # Plantilla reutilizable (no se carga como receta)
   │  └─ recipes/              # Una receta por archivo JSON
   ├─ js/
   │  ├─ data.js               # Carga automática, validación, filtros, asset() y búsqueda
   │  ├─ recipe-schema.js      # Esquema, normalización y validación de recetas
   │  ├─ favorites.js          # Favoritos en localStorage y evento favorites:change
   │  ├─ format.js             # Escapado HTML, formatos de nota/tiempo/fecha, plurales
   │  ├─ icons.js              # icon(nombre) y doodle(nombre) desde SVG
   │  └─ router.js             # Enrutado por hash (#/ruta?param=valor)
   ├─ pages/                   # Plantillas: portada, favoritos, receta, 404
   └─ styles/
      ├─ tokens.css            # Fuentes locales, paleta, radios, sombras, medidas
      ├─ base.css              # Reset, tipografía, utilidades, botones, píldoras
      ├─ layout.css            # Cabecera, buscador, navegación, menú móvil y pie
      ├─ components.css        # Buscador de sección, chips, categorías, tarjetas y favoritos
      ├─ home.css              # Estilos de la portada (hero, destacadas, secciones)
      ├─ favorites.css         # Cabecera y página de favoritos
      ├─ recipe.css            # Estilos de la ficha de receta
      └─ main.css              # Punto de entrada de estilos (importa los anteriores)
```

### Rutas (hash)

| Hash | Vista |
| --- | --- |
| `#/` | Portada |
| `#/recetas` | Portada desplazada a la sección de recetas |
| `#/recetas?categoria=dulce` | Recetas filtradas por categoría |
| `#/recetas?q=fresa` | Recetas filtradas por búsqueda |
| `#/categorias` | Portada desplazada a categorías |
| `#/favoritos` | Página de recetas favoritas guardadas en el navegador |
| `#/sobre` | Portada desplazada a «Sobre mí» |
| `#/receta/:slug` | Ficha de receta (404 si el slug no existe; también acepta el `id` interno) |

El enrutado por hash evita configurar reescrituras en el servidor y funciona en cualquier subdirectorio.

---

## Cómo añadir una receta

El recetario está pensado para crecer sin tocar código. La guía completa, con todos los campos, ejemplos y detalles de fotografías, está en [`GUIA-RECETAS.md`](GUIA-RECETAS.md).

1. **Copia la plantilla** `src/data/_plantilla-receta.json` dentro de `src/data/recipes/` con un nombre descriptivo (por ejemplo `mi-tarta-de-manzana.json`). La plantilla vive fuera de `recipes/` para que no se cargue como una receta real.
2. **Rellena el JSON**. Como mínimo `id`, `slug`, `title`, `category`, `ingredients` y `steps`; el resto de campos son opcionales y se ocultan si están vacíos.
3. **Coloca las fotografías** en `public/images/recipes/` (principal, galería y pasos) y `public/images/ingredients/` (ingredientes). En el JSON se escribe la ruta relativa a `public/`, sin barra inicial: `"images/recipes/mi-tarta.jpg"`. Relación recomendada **5:4** (1000 × 800 px). Si falta la foto principal se usa automáticamente `public/images/recipes/default.svg`.
4. **Valida y comprueba**:

```bash
npm run validate:recipes   # revisa JSON, campos, duplicados y archivos de imagen
npm run dev                # servidor de desarrollo
npm run build              # valida de nuevo y genera dist/
```

`npm run build` ejecuta `validate:recipes` antes de Vite: los errores (campo obligatorio ausente, categoría inexistente, JSON roto, `id`/`slug` duplicado o imagen referenciada que no existe) detienen el build; los avisos (por ejemplo, falta de foto principal) no lo bloquean.

Al añadir un archivo, la receta aparece automáticamente en la portada, su categoría, el buscador, la sección de recetas, la ficha `#/receta/<slug>` y favoritos. `id` se usa internamente (favoritos) y `slug` en las URLs públicas; los enlaces antiguos por `id` siguen funcionando.

### Cómo añadir o editar una categoría

Edita `src/data/categories.json`. Cada categoría tiene `id`, `name`, `description`, `icon` (archivo de `src/assets/icons/`, por ejemplo `cake`, `toast`, `honey`, `sauce`, `coffee`, `drink`, `bread`, `cream`, `croissant`, `otros`) y `accent` (`peach`, `pink`, `butter`, `berry` o `cream`). El número de recetas se calcula solo; las categorías sin recetas muestran un estado vacío con enlace a todas las recetas.

### Favoritos

Los favoritos se guardan solo en el navegador con `localStorage` (clave `dulce-recetario:favoritos`), por lo que no requieren cuentas ni backend. Si el navegador bloquea el almacenamiento, funcionan durante la sesión actual. El módulo `src/js/favorites.js` expone `getFavorites`, `getFavoriteCount`, `isFavorite` y `toggleFavorite`, y emite el evento `favorites:change`.

### Iconos e ilustraciones

- Los **iconos** viven en `src/assets/icons/` y se usan con `icon('nombre')`; heredan el color del texto (`currentColor`). Pueden ser de línea o ilustrados.
- Las **ilustraciones decorativas** viven en `src/assets/illustrations/` y se usan con `doodle('nombre')`.
- Todo el contenido de texto editable (marca, hero, «El recetario», footer) está en `src/data/site.json`.

---

## Personalización

- **Colores, fuentes, radios, sombras y medidas**: `src/styles/tokens.css`.
- **Textos de marca y secciones**: `src/data/site.json`.
- **Estilos por zona**: cada bloque tiene su archivo (`home.css`, `favorites.css`, `recipe.css`, `layout.css`, `components.css`).

---

## Despliegue

`vite.config.js` usa `base: './'`, por lo que `dist/` funciona en la raíz de un dominio o en un subdirectorio, sin tocar rutas:

- **GitHub Pages**: publicar el contenido de `dist/` (rama `gh-pages` o carpeta `/docs`).
- **Netlify / Cloudflare Pages / Vercel**: directorio de salida `dist`, comando `npm run build`.
- **Cualquier hosting estático o USB**: subir `dist/` tal cual.

No se necesita `_redirects`, `404.html` ni reglas de reescritura gracias al enrutado por hash.

---

## Decisiones técnicas

- **Vite sin framework de UI**: solo una dependencia de desarrollo, salida estática mínima y plantillas con funciones que devuelven HTML.
- **Recetas como JSON independientes**: `import.meta.glob` descubre automáticamente los archivos de `src/data/recipes/`; añadir una receta no requiere tocar código. Un esquema puro compartido (`src/js/recipe-schema.js`) normaliza y valida los datos tanto en la web como en el script `npm run validate:recipes` que precede al build. La imagen predeterminada (`public/images/recipes/default.svg`) cubre el caso de foto ausente o rota.
- **Fuentes locales**: `Baloo 2` y `Nunito` (SIL Open Font License, licencias en `src/assets/fonts/`) evitan peticiones a Google Fonts y funcionan sin conexión.
- **SVG propios incrustados**: los iconos se importan en crudo para colorearlos con CSS; las imágenes de recetas se sirven desde `public/images/recipes/`.
- **Seguridad básica**: todo el texto de los datos se escapa con `escapeHtml` antes de insertarlo en las plantillas.

---

## Próximos pasos sugeridos

Funcionalidades que encajan con esta base sin cambiar la arquitectura:

- Lista de la compra generada desde los ingredientes de una o varias recetas.
- Temporizadores por paso y modo cocina a pantalla completa.
- Etiquetas clicables.
- Modo oscuro/claro con tokens CSS.
- Sustituir las ilustraciones SVG de ejemplo por fotografías reales de las recetas y de los ingredientes.
- Ampliar la galería con visor a pantalla completa (lightbox) y pies de foto enriquecidos.
