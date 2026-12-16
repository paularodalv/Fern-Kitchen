# Guía para añadir recetas

El recetario está pensado para crecer sin tocar el código de la web. Cada receta es un archivo JSON independiente dentro de `src/data/recipes/`; la web descubre todos los archivos automáticamente y los muestra en la portada, las categorías, el buscador, la sección de recetas, los favoritos y su ficha individual.

---

## 1. Estructura de carpetas

```text
recetario-dulce/
├─ src/
│  └─ data/
│     ├─ categories.json             # Categorías válidas
│     ├─ _plantilla-receta.json      # Plantilla reutilizable (NO se carga como receta)
│     └─ recipes/
│        ├─ tarta-de-fresas-y-chocolate.json
│        ├─ tostada-de-aguacate-y-huevo.json
│        ├─ sirope-de-vainilla-casero.json
│        ├─ salsa-de-chocolate-caliente.json
│        ├─ cafe-bombon.json
│        └─ …                         # Una receta por archivo .json
├─ public/
│  └─ images/
│     ├─ recipes/                    # Fotos principales, galería y pasos
│     │  └─ default.svg              # Imagen predeterminada si falta la principal
│     └─ ingredients/                # Fotos opcionales de ingredientes
└─ scripts/
   └─ validate-recipes.mjs           # Validación del catálogo (npm run validate:recipes)
```

> La plantilla está fuera de `src/data/recipes/` a propósito: todo lo que se coloque dentro de esa carpeta se carga como una receta real. No copies la plantilla dentro de `recipes/`.

---

## 2. Añadir una receta en 4 pasos

1. **Copia la plantilla** `src/data/_plantilla-receta.json` a `src/data/recipes/` con un nombre descriptivo, por ejemplo `mi-tarta-de-manzana.json`.
2. **Rellena el JSON** con los datos de tu receta. Cambia como mínimo `id`, `slug`, `title`, `category`, `ingredients` y `steps`. El resto de campos son opcionales o tienen valores por defecto.
3. **Coloca las fotografías** en `public/images/recipes/` (y, si quieres, las de ingredientes en `public/images/ingredients/`). En el JSON escribe la ruta relativa a `public/`, sin barra inicial:
   - `"image": "images/recipes/mi-tarta.jpg"`
   - `"image": "images/recipes/mi-tarta-galeria-1.jpg"`
   - `"image": "images/recipes/mi-tarta-paso-2.jpg"`
   - `"image": "images/ingredients/manzana.jpg"`
4. **Valida y comprueba**:
   ```bash
   npm run validate:recipes   # revisa JSON, campos, duplicados e imágenes
   npm run dev                # abre http://localhost:5173 y revisa la receta
   npm run build              # valida de nuevo y genera dist/
   ```
   `npm run build` ejecuta `validate:recipes` antes de compilar: si hay errores, el build se detiene y te dice exactamente qué archivo y campo hay que corregir.

La receta aparecerá automáticamente en:
- La sección **Todas las recetas** y en **Recetas destacadas** si `"featured": true`.
- Su **categoría** (y en el chip de categoría correspondiente).
- El **buscador** (por nombre, descripción, subcategoría, etiquetas, ingredientes y títulos de pasos).
- Su **ficha individual** en `#/receta/<slug>`.
- **Favoritos** cuando se pulsa el corazón.

---

## 3. Dónde van las fotografías

| Tipo | Carpeta | Campo del JSON | Obligatoria |
| --- | --- | --- | --- |
| Foto principal | `public/images/recipes/` | `image` | No: si falta se usa `images/recipes/default.svg` |
| Galería | `public/images/recipes/` | `gallery[].image` | No |
| Foto de un paso | `public/images/recipes/` | `steps[].image` | No |
| Foto de un ingrediente | `public/images/ingredients/` | `ingredients[].image` | No |

Consejos:
- Relación de aspecto recomendada: **5:4** (por ejemplo 1000 × 800 px). Las fotos de galería se recortan a 5:4.
- Formatos: JPG o WebP para fotografías; SVG para ilustraciones.
- Usa nombres en minúsculas y sin espacios ni tildes: `tarta-manzana.jpg`, `tarta-manzana-paso-1.jpg`.
- Todas las rutas se escriben **sin `/` inicial** y relativas a `public/`.
- Si una foto principal falta o está mal escrita, se muestra la imagen predeterminada; si el archivo no existe, el validador te avisa con un error para que corrijas la ruta.

---

## 4. Campos del JSON

### Obligatorios

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `id` | texto | Identificador único. Minúsculas, números y guiones. |
| `slug` | texto | Slug público único para la URL `#/receta/<slug>`. |
| `title` | texto | Nombre de la receta. |
| `category` | texto | Debe ser un `id` de `src/data/categories.json`. |
| `ingredients` | lista | Al menos un ingrediente válido. |
| `steps` | lista | Al menos un paso con texto. |

> Si falta `slug`, se genera a partir del `id`; si falta `id`, se usa el `slug`. Aun así, lo recomendable es escribir los dos para tenerlos controlados.

### Recomendados y opcionales

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `subtitle` | texto | Frase corta que acompaña al título. |
| `description` | texto | Presentación que aparece sobre los pasos. |
| `subcategory` | texto | Subcategoría visible en la ficha (por ejemplo «Tartas»). |
| `image` | ruta | Foto principal. Si falta, se usa la predeterminada. |
| `imageAlt` | texto | Texto alternativo de la foto principal. |
| `gallery` | lista | Fotos extra: `{ "image": "...", "alt": "..." }`. Si está vacía, la galería no se muestra. |
| `rating` | número 0–5 | Valoración opcional. Si es `0` o falta, no se muestra. |
| `prepMinutes` | número | Tiempo de preparación en minutos. |
| `cookMinutes` | número | Tiempo de cocción en minutos. |
| `timeMinutes` | número | Tiempo total. Si falta, se calcula sumando preparación y cocción. |
| `difficulty` | texto | Dificultad (informativa: «Fácil», «Media»…). |
| `approxPrice` | número | Precio orientativo en euros. Si falta o es 0, no se muestra. |
| `servings` | número | Número de raciones base (por defecto 1). |
| `servingsOne` | texto | Ración en singular («porción»). Si falta, se deriva de `servingsLabel`. |
| `servingsLabel` | texto | Ración en plural («porciones»). |
| `tips` | lista de textos | Consejos. Si está vacía, no se muestra el apartado. |
| `observations` | lista de textos | Observaciones. |
| `conservation` | texto | Conservación. |
| `allergens` | lista de textos | Alérgenos. Si está vacía, no se muestra el apartado. |
| `utensils` | lista de textos | Utensilios necesarios. |
| `personalNotes` | texto | Notas personales. |
| `tags` | lista de textos | Etiquetas de la ficha. |
| `featured` | booleano | `true` para aparecer en «Recetas destacadas». Por defecto `false`. |
| `createdAt` | fecha `AAAA-MM-DD` | Fecha de creación. Se muestra formateada en la ficha. |

### Ingredientes

```json
{
  "name": "Harina de trigo",
  "quantity": 200,
  "unit": "g",
  "note": "tamizada",
  "icon": "flour",
  "image": "images/ingredients/harina.jpg"
}
```

- `quantity` + `unit`: cantidad numérica y unidad. Se escalan automáticamente al cambiar de raciones en la ficha.
- Para ingredientes sin cantidad fija («al gusto», «una pizca»…): usa `"quantity": null` y `"amount": "Al gusto"`. No se escalan.
- `note` es un matiz opcional («maduro», «grande»).
- `image` es opcional. Si no se indica, se usa el icono SVG de `icon` (si el icono no existe, se usa `bowl`).
- También se admite el formato antiguo `{ "name": "Harina", "amount": "200 g" }`; se interpreta como cantidad 200 y unidad `g`.

### Pasos

```json
{
  "title": "Mezcla los ingredientes secos",
  "text": "Tamiza la harina con la levadura y reserva.",
  "image": "images/recipes/mi-receta-paso-1.jpg",
  "imageAlt": "Bol con la harina tamizada"
}
```

`image` y `imageAlt` son opcionales. Si no hay imagen, el paso se muestra solo con su texto.

### Galería

```json
"gallery": [
  {
    "image": "images/recipes/mi-tarta-galeria-1.jpg",
    "alt": "Porción de tarta servida en un plato"
  },
  {
    "image": "images/recipes/mi-tarta-galeria-2.jpg",
    "alt": "Ingredientes de la tarta sobre la mesa"
  }
]
```

También se acepta una lista de rutas simples (`["images/recipes/foto-1.jpg"]`). Si `gallery` está vacía u omitida, la sección **Galería** no se renderiza.

---

## 5. Validación e imagen predeterminada

`npm run validate:recipes` comprueba:

- Que todos los `.json` de `src/data/recipes/` son JSON válido.
- Campos obligatorios, tipos, categorías existentes y valores numéricos correctos.
- Que no se repitan `id` ni `slug`.
- Que la plantilla `_plantilla-receta.json` sigue siendo válida.
- Que existen en `public/` las imágenes referenciadas (principal, galería, pasos e ingredientes).

Qué ocurre con los problemas:

- **Errores** (falta un campo obligatorio, categoría inexistente, JSON roto, id/slug duplicado, imagen referenciada que no existe…): la receta no se carga en la web y el build se detiene. Hay que corregirlos.
- **Avisos** (por ejemplo, falta la fotografía principal): la receta sí se carga; si falta la foto principal se usa automáticamente `public/images/recipes/default.svg`. Los avisos no detienen el build.

Además, en desarrollo la web escribe los avisos de validación en la consola del navegador, y si una imagen principal no carga en tiempo de ejecución se sustituye automáticamente por la imagen predeterminada.

Todos los apartados opcionales vacíos se ocultan automáticamente: subtítulo, descripción, subcategoría, galería, etiquetas, valoración, precio, fechas, consejos, observaciones, conservación, alérgenos, utensilios, notas personales e incluso el bloque completo de «Información adicional» si no queda ninguna tarjeta.

---

## 6. Categorías

Las categorías están en `src/data/categories.json`. Cada una tiene `id`, `name`, `description`, `icon` y `accent`. Puedes añadir una categoría nueva editando ese archivo; después usa su `id` en el campo `category` de tus recetas.

Categorías actuales: `dulce`, `salado`, `siropes`, `salsas`, `cafes`, `bebidas`, `masas`, `cremas`, `desayunos` y `otros`.

---

## 7. Ejemplos incluidos

Los 11 JSON de `src/data/recipes/` sirven como ejemplos reales y cubren todos los tipos pedidos:

- **Dulce**: `tarta-de-fresas-y-chocolate.json` (incluye galería de ejemplo) y `vasitos-de-limon-y-yogur.json`.
- **Salado**: `tostada-de-aguacate-y-huevo.json`.
- **Sirope**: `sirope-de-vainilla-casero.json` (sin alérgenos: su tarjeta se oculta).
- **Salsa**: `salsa-de-chocolate-caliente.json`.
- **Café**: `cafe-bombon.json`.
- **Otros ejemplos**: batido, crema pastelera, masa de pizza, galletas y palomitas.

La plantilla `src/data/_plantilla-receta.json` contiene todos los campos con valores de ejemplo listos para copiar.
