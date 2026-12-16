# Dulce Recetario

Base de un **recetario digital personal** 100 % estática: HTML5, CSS3 y JavaScript moderno, empaquetado con [Vite](https://vite.dev/). No tiene backend, base de datos, cuentas ni peticiones a servicios externos en tiempo de ejecución; se puede alojar gratis en cualquier hosting de sitios estáticos.

Estética pastel (fresa, melocotón, crema y chocolate), tipografía redondeada, ilustraciones e iconos SVG propios y diseño adaptable a escritorio, tablet y móvil.

---

## Puesta en marcha

Requisitos: Node.js 20 o superior (probado con Node 24) y npm.

```bash
npm install      # instala Vite (única dependencia, solo de desarrollo)
npm run dev      # servidor de desarrollo con recarga en caliente (http://localhost:5173)
npm run build    # genera la web lista para publicar en dist/
npm run preview  # sirve dist/ localmente para comprobar el resultado final
```

`dist/` contiene únicamente archivos estáticos (HTML, CSS, JS, fuentes, SVG e imágenes). No necesita Node ni configuración especial en el servidor.

---

## Qué incluye

- **Cabecera fija** con logotipo, menú (`Inicio`, `Categorías`, `Todas las recetas`, `Favoritos` y `Sobre mí`), buscador en escritorio y **menú desplegable en móvil/tablet** con buscador propio y contador de favoritos.
- **Portada** con hero rosa pastel ilustrado y decorado (estrellas, fresas, tarta, cupcake, varillas…), estadísticas, **10 categorías dinámicas** con su conteo de recetas, **recetas destacadas** y sección «Sobre mí».
- **Categorías**: Dulce, Salado, Siropes, Salsas, Cafés, Bebidas, Masas, Cremas y rellenos, Desayunos y Otros. Cada tarjeta muestra nombre, ilustración, descripción, número de recetas y enlace a sus recetas.
- **11 recetas de ejemplo** repartidas entre todas las categorías; 4 están marcadas como destacadas.
- **Buscador en directo** por nombre, etiquetas, categoría e ingredientes (insensible a mayúsculas y tildes), sincronizado entre cabecera, menú móvil y sección de recetas. En la portada filtra al escribir y refleja el término en la URL (`?q=`); desde otras páginas navega a `#/recetas?q=…`. Incluye contador de resultados y estado «sin resultados».
- **Favoritos funcionales sin servidor**: el corazón de cada tarjeta guarda la receta en `localStorage` (clave `dulce-recetario:favoritos`), actualiza el contador de la cabecera y tiene página propia en `#/favoritos`, con estado vacío.
- **Filtro por categoría desde la URL** (`#/recetas?categoria=dulce`), con título de pestaña y estado vacío propios.
- **Ficha de receta individual reutilizable** (`#/receta/:id`), generada automáticamente desde el JSON de cada receta: cabecera melocotón con botón circular de volver y favorito, ilustración principal grande, categoría, valoración, tiempo total, preparación, cocción y precio aproximado; selector de raciones con botones −/+ que recalcula las cantidades de los ingredientes y conserva la cantidad original como referencia; ingredientes en tarjetas con imagen opcional; elaboración numerada con fotografía opcional por paso; información adicional (consejos, observaciones, conservación, alérgenos, utensilios y notas personales); y acciones para favoritos, imprimir, compartir con la función nativa del navegador (con copia del enlace como alternativa) y volver al inicio. Incluye estilos de impresión limpia.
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
├─ public/                     # Se copia tal cual a dist/
│  ├─ favicon.svg
│  └─ images/
│     ├─ recipes/              # Fotografías/ilustraciones de las recetas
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
   │  └─ recipes/              # Una receta por archivo JSON
   ├─ js/
   │  ├─ data.js               # Carga de datos, filtros, destacadas, asset() y búsqueda
   │  ├─ favorites.js          # Favoritos en localStorage y evento favorites:change
   │  ├─ format.js             # Escapado HTML, formatos de nota/tiempo, plurales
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
| `#/receta/:id` | Ficha de receta (404 si el `id` no existe) |

El enrutado por hash evita configurar reescrituras en el servidor y funciona en cualquier subdirectorio.

---

## Cómo añadir una receta

1. **Añade la imagen** en `public/images/recipes/`. Formato recomendado: relación **5:4** (por ejemplo 1000 × 800 px), JPG/WebP para fotos o SVG para ilustraciones.
2. **Crea el JSON** en `src/data/recipes/` (el nombre del archivo es libre; el que manda es el campo `id`). Se incluye automáticamente en la siguiente compilación o recarga.

```json
{
  "id": "mi-receta-nueva",
  "title": "Mi receta nueva",
  "subtitle": "Una frase corta que resume el plato.",
  "description": "Texto de presentación que aparece sobre los pasos de elaboración.",
  "category": "dulce",
  "tags": ["Sin horno", "Para compartir"],
  "featured": true,
  "image": "images/recipes/mi-receta.jpg",
  "imageAlt": "Descripción de la imagen para lectores de pantalla",
  "rating": 4.7,
  "prepMinutes": 20,
  "cookMinutes": 10,
  "timeMinutes": 30,
  "difficulty": "Fácil",
  "approxPrice": 4.5,
  "servings": 4,
  "servingsOne": "porción",
  "servingsLabel": "porciones",
  "ingredients": [
    { "name": "Harina", "quantity": 200, "unit": "g", "icon": "flour", "image": "images/ingredients/harina.svg" },
    { "name": "Huevos", "quantity": 2, "unit": "unidad", "note": "grandes", "icon": "egg" },
    { "name": "Sal", "quantity": null, "amount": "Al gusto", "icon": "sugar" }
  ],
  "steps": [
    { "title": "Paso corto", "text": "Explicación del paso con calma." },
    { "title": "Paso con foto", "text": "Otro paso.", "image": "images/recipes/mi-receta-paso-2.jpg" }
  ],
  "tips": ["Consejo opcional que aparecerá en «Consejos»."],
  "observations": ["Observación opcional sobre el proceso o el resultado."],
  "conservation": "Cómo se conserva y durante cuánto tiempo.",
  "allergens": ["Gluten", "Lácteos", "Huevo"],
  "utensils": ["Bol grande", "Varillas"],
  "personalNotes": "Nota personal o variación de la receta.",
  "createdAt": "2026-12-16"
}
```

- `id` debe ser un **slug único** (minúsculas, números y guiones). Si se omite, se genera a partir del `title`. La ruta pública es `#/receta/<id>`.
- `category` debe coincidir con un `id` de `src/data/categories.json`.
- `featured: true` es opcional: marca la receta para que aparezca en «Recetas destacadas». Si no se indica, vale `false`.
- `prepMinutes`, `cookMinutes` y `timeMinutes` se muestran como «45 min» o «1 h 30 min». Si falta `timeMinutes`, se calcula sumando preparación y cocción.
- `approxPrice` es opcional; se formatea en euros (`4,50 €`). `rating` es opcional; si es `0` o no se indica, la ficha y la tarjeta no muestran valoración.
- `servingsOne` y `servingsLabel` permiten mostrar la ración en singular o plural («1 porción» / «8 porciones»). El selector de raciones escala automáticamente los ingredientes con `quantity` y `unit` numéricos y muestra la cantidad base como «Original: …».
- Los ingredientes con `"quantity": null` y `"amount": "Al gusto"` no se escalan. `note` es un matiz opcional («maduras», «grandes»). `image` es opcional: si falta se usa el icono indicado en `icon`.
- `steps[].image` y `steps[].imageAlt` son opcionales para añadir una fotografía a cualquier paso.
- `tips` y `notes` son alias: las recetas antiguas con `notes` siguen funcionando. `observations`, `allergens`, `utensils`, `conservation` y `personalNotes` son opcionales; las tarjetas de información adicional se generan solo si hay contenido (Alérgenos muestra «Sin alérgenos destacados» si la lista está vacía).
- Los iconos de ingredientes son opcionales: si el nombre no existe se usa el icono `bowl`.
- Iconos disponibles para ingredientes: `strawberry`, `chocolate`, `cream`, `biscuit`, `butter`, `sugar`, `bowl`, `oats`, `flour`, `egg`, `honey`, `lemon`, `banana`, `milk`, `coffee`, `toast`, `drink`, `sauce`, `bread` (y cualquier otro SVG que añadas en `src/assets/icons/`).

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
- **Recetas como JSON independientes**: `import.meta.glob` descubre los archivos automáticamente; añadir una receta no requiere tocar código.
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
