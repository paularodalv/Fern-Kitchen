/**
 * Esquema y validación de recetas.
 *
 * Este módulo es JavaScript puro (sin dependencias de Vite ni del DOM) para que
 * lo usen tanto la web (src/js/data.js) como el script de línea de comandos
 * (scripts/validate-recipes.mjs).
 */

export const DEFAULT_RECIPE_IMAGE = 'images/recipes/default.svg';

const INVARIABLE_UNITS = new Set(['g', 'mg', 'kg', 'ml', 'cl', 'dl', 'l']);

const UNIT_FORMS = {
  unidad: ['unidad', 'unidades'],
  cucharada: ['cucharada', 'cucharadas'],
  cucharadita: ['cucharadita', 'cucharaditas'],
  taza: ['taza', 'tazas'],
  pizca: ['pizca', 'pizcas'],
  rebanada: ['rebanada', 'rebanadas'],
  chorrito: ['chorrito', 'chorritos'],
  tira: ['tira', 'tiras'],
  ración: ['ración', 'raciones'],
  porción: ['porción', 'porciones'],
  vaso: ['vaso', 'vasos'],
  tarro: ['tarro', 'tarros'],
  base: ['base', 'bases'],
  galleta: ['galleta', 'galletas'],
  tostada: ['tostada', 'tostadas'],
};

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function slugify(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeStringArray(value, field, source, issues, { allowString = false } = {}) {
  if (value === undefined || value === null || value === '') return [];

  if (allowString && typeof value === 'string') {
    const text = value.trim();
    return text ? [text] : [];
  }

  if (!Array.isArray(value)) {
    issues.push({
      level: 'warning',
      source,
      field,
      message: `"${field}" debe ser una lista de textos; se ha ignorado.`,
    });
    return [];
  }

  return value
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean);
}

function normalizeGallery(value, source, issues) {
  if (value === undefined || value === null || value === '') return [];

  if (!Array.isArray(value)) {
    issues.push({
      level: 'warning',
      source,
      field: 'gallery',
      message: '"gallery" debe ser una lista; se ha ignorado.',
    });
    return [];
  }

  const gallery = [];
  value.forEach((entry, index) => {
    if (typeof entry === 'string') {
      const image = entry.trim();
      if (image) gallery.push({ image, alt: '' });
      return;
    }

    if (isPlainObject(entry)) {
      const image = cleanString(entry.image ?? entry.src);
      if (!image) {
        issues.push({
          level: 'warning',
          source,
          field: `gallery[${index}]`,
          message: 'Fotografía de galería sin ruta "image"; se ha ignorado.',
        });
        return;
      }
      gallery.push({ image, alt: cleanString(entry.alt) });
      return;
    }

    issues.push({
      level: 'warning',
      source,
      field: `gallery[${index}]`,
      message: 'Elemento de galería no válido; se ha ignorado.',
    });
  });

  return gallery;
}

function normalizeIngredients(value, source, issues) {
  if (value === undefined || value === null) return [];

  if (!Array.isArray(value)) {
    issues.push({
      level: 'error',
      source,
      field: 'ingredients',
      message: '"ingredients" debe ser una lista.',
    });
    return [];
  }

  const ingredients = [];

  value.forEach((entry, index) => {
    if (!isPlainObject(entry)) {
      issues.push({
        level: 'warning',
        source,
        field: `ingredients[${index}]`,
        message: 'Ingrediente no válido; se ha ignorado.',
      });
      return;
    }

    const name = cleanString(entry.name);
    if (!name) {
      issues.push({
        level: 'warning',
        source,
        field: `ingredients[${index}].name`,
        message: 'Ingrediente sin nombre; se ha ignorado.',
      });
      return;
    }

    let quantity = null;
    if (entry.quantity !== undefined && entry.quantity !== null && entry.quantity !== '') {
      const parsed = Number(entry.quantity);
      if (Number.isFinite(parsed) && parsed > 0) {
        quantity = parsed;
      } else {
        issues.push({
          level: 'warning',
          source,
          field: `ingredients[${index}].quantity`,
          message: `Cantidad no válida para "${name}"; usa un número mayor que 0 o null.`,
        });
      }
    }

    let unit = cleanString(entry.unit);
    let amount = cleanString(entry.amount);

    // Compatibilidad con ingredientes escritos solo como "200 g".
    if (quantity === null && amount && !/al gusto/i.test(amount)) {
      const match = amount.match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
      if (match) {
        const parsed = Number(match[1].replace(',', '.'));
        if (Number.isFinite(parsed) && parsed > 0) {
          quantity = parsed;
          if (!unit) unit = match[2].trim();
        }
      }
    }

    const normalized = {
      name,
      quantity,
      unit: quantity === null ? unit : unit || '',
      amount: amount || (quantity === null ? 'Al gusto' : ''),
      note: cleanString(entry.note),
      icon: cleanString(entry.icon) || 'bowl',
      image: cleanString(entry.image),
    };

    // Evita unidades con mayúsculas o espacios raros en la plantilla.
    if (normalized.unit && INVARIABLE_UNITS.has(normalized.unit.toLowerCase())) {
      normalized.unit = normalized.unit.toLowerCase();
    }

    ingredients.push(normalized);
  });

  return ingredients;
}

function normalizeSteps(value, source, issues) {
  if (value === undefined || value === null) return [];

  if (!Array.isArray(value)) {
    issues.push({
      level: 'error',
      source,
      field: 'steps',
      message: '"steps" debe ser una lista.',
    });
    return [];
  }

  const steps = [];

  value.forEach((entry, index) => {
    if (!isPlainObject(entry)) {
      issues.push({
        level: 'warning',
        source,
        field: `steps[${index}]`,
        message: 'Paso no válido; se ha ignorado.',
      });
      return;
    }

    const text = cleanString(entry.text);
    if (!text) {
      issues.push({
        level: 'warning',
        source,
        field: `steps[${index}].text`,
        message: 'Paso sin texto; se ha ignorado.',
      });
      return;
    }

    steps.push({
      title: cleanString(entry.title) || `Paso ${steps.length + 1}`,
      text,
      image: cleanString(entry.image),
      imageAlt: cleanString(entry.imageAlt),
    });
  });

  return steps;
}

function parseNumber(value, { min = 0, max = Infinity } = {}) {
  if (value === undefined || value === null || value === '') return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) return null;
  return parsed;
}

/**
 * Valida y normaliza una receta individual.
 * Devuelve `{ recipe, errors, warnings }`; `recipe` es null si hay errores graves.
 */
export function normalizeRecipeData(raw, {
  source = 'receta.json',
  categoryIds = [],
  fallbackImage = DEFAULT_RECIPE_IMAGE,
} = {}) {
  const issues = [];
  const error = (field, message) => issues.push({ level: 'error', source, field, message });
  const warning = (field, message) => issues.push({ level: 'warning', source, field, message });

  if (!isPlainObject(raw)) {
    error('root', 'El archivo debe contener un objeto JSON de receta.');
    return { recipe: null, errors: issues.filter((i) => i.level === 'error'), warnings: [] };
  }

  const title = cleanString(raw.title);
  if (!title) error('title', 'Falta el nombre de la receta ("title").');

  let id = cleanString(raw.id);
  let slug = slugify(cleanString(raw.slug));

  if (!id && !slug) {
    error('id', 'Falta "id" (o al menos "slug") para identificar la receta.');
  } else if (!id) {
    id = slug;
    warning('id', 'No hay "id"; se usa el slug como identificador.');
  } else if (!slug) {
    slug = slugify(id);
    warning('slug', 'No hay "slug"; se genera a partir del id.');
  }

  if (raw.slug && slug !== cleanString(raw.slug)) {
    warning('slug', `El slug "${raw.slug}" se ha normalizado a "${slug}".`);
  }

  const category = cleanString(raw.category);
  if (!category) {
    error('category', 'Falta la categoría ("category").');
  } else if (categoryIds.length && !categoryIds.includes(category)) {
    error(
      'category',
      `La categoría "${category}" no existe en categories.json. Válidas: ${categoryIds.join(', ')}.`,
    );
  }

  const tags = normalizeStringArray(raw.tags, 'tags', source, issues);
  const gallery = normalizeGallery(raw.gallery, source, issues);
  const ingredients = normalizeIngredients(raw.ingredients, source, issues);
  const steps = normalizeSteps(raw.steps, source, issues);

  if (ingredients.length === 0) {
    error('ingredients', 'La receta necesita al menos un ingrediente válido.');
  }
  if (steps.length === 0) {
    error('steps', 'La receta necesita al menos un paso de elaboración válido.');
  }

  const rawImage = cleanString(raw.image);
  if (!rawImage) {
    warning('image', `La receta no tiene fotografía principal; se usará "${fallbackImage}".`);
  }

  const ratingValue = parseNumber(raw.rating, { min: 0, max: 5 });
  if (raw.rating !== undefined && raw.rating !== null && raw.rating !== '' && ratingValue === null) {
    warning('rating', 'La valoración debe ser un número entre 0 y 5; se ha ignorado.');
  }

  const prepMinutes = parseNumber(raw.prepMinutes) ?? 0;
  const cookMinutes = parseNumber(raw.cookMinutes) ?? 0;
  const explicitTotal = parseNumber(raw.timeMinutes);
  const totalMinutes = explicitTotal ?? prepMinutes + cookMinutes;

  const approxPrice = parseNumber(raw.approxPrice);
  if (
    raw.approxPrice !== undefined &&
    raw.approxPrice !== null &&
    raw.approxPrice !== '' &&
    approxPrice === null
  ) {
    warning('approxPrice', 'El precio orientativo debe ser un número positivo; se ha ignorado.');
  }

  const servings = Math.max(1, Math.round(parseNumber(raw.servings, { min: 1 }) ?? 1));
  if (raw.servings !== undefined && raw.servings !== null && raw.servings !== '') {
    if (parseNumber(raw.servings, { min: 1 }) === null) {
      warning('servings', 'El número de raciones debe ser un número mayor que 0; se usa 1.');
    }
  }

  const servingsLabel = cleanString(raw.servingsLabel) || 'porciones';
  let servingsOne = cleanString(raw.servingsOne);
  if (!servingsOne) {
    servingsOne = /iones$/i.test(servingsLabel)
      ? `${servingsLabel.slice(0, -5)}ión`
      : /s$/i.test(servingsLabel)
        ? servingsLabel.slice(0, -1)
        : servingsLabel;
  }

  const errors = issues.filter((i) => i.level === 'error');
  const warnings = issues.filter((i) => i.level === 'warning');
  if (errors.length) return { recipe: null, errors, warnings };

  const recipe = {
    id,
    slug,
    title,
    subtitle: cleanString(raw.subtitle),
    description: cleanString(raw.description),
    category,
    subcategory: cleanString(raw.subcategory),
    image: rawImage || fallbackImage,
    imageAlt: cleanString(raw.imageAlt) || title,
    gallery,
    rating: ratingValue ?? 0,
    prepMinutes,
    cookMinutes,
    timeMinutes: totalMinutes,
    difficulty: cleanString(raw.difficulty),
    approxPrice,
    servings,
    servingsOne,
    servingsLabel,
    ingredients,
    steps,
    tips: normalizeStringArray(raw.tips ?? raw.notes, 'tips', source, issues, { allowString: true }),
    observations: normalizeStringArray(raw.observations, 'observations', source, issues),
    conservation: cleanString(raw.conservation),
    allergens: normalizeStringArray(raw.allergens, 'allergens', source, issues),
    utensils: normalizeStringArray(raw.utensils, 'utensils', source, issues),
    personalNotes: cleanString(raw.personalNotes),
    tags,
    featured: raw.featured === true,
    createdAt: cleanString(raw.createdAt),
  };

  return { recipe, errors: [], warnings };
}

/**
 * Normaliza un catálogo completo y comprueba que id y slug no se repitan.
 * `entries` es una lista de `{ source, data }`.
 */
export function normalizeRecipeCatalog(entries, {
  categoryIds = [],
  fallbackImage = DEFAULT_RECIPE_IMAGE,
} = {}) {
  const recipes = [];
  const issues = [];
  const seenIds = new Map();
  const seenSlugs = new Map();

  for (const entry of entries) {
    const source = entry?.source ?? 'receta.json';
    const { recipe, errors, warnings } = normalizeRecipeData(entry?.data, {
      source,
      categoryIds,
      fallbackImage,
    });

    issues.push(...errors, ...warnings);
    if (!recipe) continue;

    if (seenIds.has(recipe.id)) {
      issues.push({
        level: 'error',
        source,
        field: 'id',
        message: `El id "${recipe.id}" ya está usado por ${seenIds.get(recipe.id)}; receta ignorada.`,
      });
      continue;
    }

    if (seenSlugs.has(recipe.slug)) {
      issues.push({
        level: 'error',
        source,
        field: 'slug',
        message: `El slug "${recipe.slug}" ya está usado por ${seenSlugs.get(recipe.slug)}; receta ignorada.`,
      });
      continue;
    }

    seenIds.set(recipe.id, source);
    seenSlugs.set(recipe.slug, source);
    recipes.push(recipe);
  }

  return { recipes, issues };
}

export function formatIssues(issues) {
  return issues
    .map((issue) => {
      const label = issue.level === 'error' ? 'ERROR' : 'AVISO';
      const field = issue.field ? ` [${issue.field}]` : '';
      return `${label} ${issue.source}${field}: ${issue.message}`;
    })
    .join('\n');
}
