import siteData from '../data/site.json';
import categoriesData from '../data/categories.json';
import { normalizeText } from './format.js';
import {
  DEFAULT_RECIPE_IMAGE,
  formatIssues,
  normalizeRecipeCatalog,
} from './recipe-schema.js';

// Cada receta es un JSON independiente dentro de src/data/recipes/.
// Al añadir un archivo nuevo, Vite lo incluye automáticamente en el build.
// La plantilla vive fuera de esta carpeta (_plantilla-receta.json) para que
// no se cargue como si fuera una receta real.
const recipeFiles = import.meta.glob('../data/recipes/*.json', {
  eager: true,
  import: 'default',
});

export const site = siteData;
export const categories = categoriesData.items;

const recipeEntries = Object.entries(recipeFiles)
  .map(([path, data]) => ({
    source: path.split('/').pop() ?? path,
    data,
  }))
  .sort((a, b) => a.source.localeCompare(b.source, 'es'));

const catalog = normalizeRecipeCatalog(recipeEntries, {
  categoryIds: categories.map((category) => category.id),
  fallbackImage: DEFAULT_RECIPE_IMAGE,
});

const recipes = [...catalog.recipes].sort((a, b) => a.title.localeCompare(b.title, 'es'));

// Avisos y errores de validación del catálogo (también los revisa
// `npm run validate:recipes` antes de cada build).
export const recipeDataIssues = catalog.issues;
export { DEFAULT_RECIPE_IMAGE };

if (import.meta.env.DEV && recipeDataIssues.length) {
  console.warn(`[recetas] Se han encontrado avisos en los datos:\n${formatIssues(recipeDataIssues)}`);
}

export function getRecipes() {
  return recipes;
}

export function getRecipeDataIssues() {
  return [...recipeDataIssues];
}

/** Busca una receta por su slug público (el que usan las URLs). */
export function getRecipeBySlug(slug) {
  const key = String(slug ?? '').trim();
  if (!key) return null;
  return recipes.find((recipe) => recipe.slug === key) ?? null;
}

/** Busca una receta por su id interno (usado por favoritos y compatibilidad). */
export function getRecipeById(id) {
  const key = String(id ?? '').trim();
  if (!key) return null;
  return recipes.find((recipe) => recipe.id === key) ?? null;
}

/**
 * Resuelve una receta a partir del valor de la URL.
 * Acepta el slug público y, por compatibilidad, el id interno.
 */
export function resolveRecipe(identifier) {
  const key = String(identifier ?? '').trim();
  if (!key) return null;
  return (
    recipes.find((recipe) => recipe.slug === key) ??
    recipes.find((recipe) => recipe.id === key) ??
    null
  );
}

export function getCategoryById(id) {
  return categories.find((category) => category.id === id) ?? null;
}

export function getRecipesByCategory(categoryId) {
  return recipes.filter((recipe) => recipe.category === categoryId);
}

/** Recetas marcadas con `"featured": true` en su JSON. */
export function getFeaturedRecipes() {
  return recipes.filter((recipe) => recipe.featured);
}

/**
 * Convierte una ruta relativa a `public/` en una URL válida
 * tanto en desarrollo como en el build con `base: './'`.
 */
export function asset(path = '') {
  const cleanPath = String(path).replace(/^\.?\//, '');
  return `${import.meta.env.BASE_URL}${cleanPath}`;
}

/** Texto plano normalizado para el buscador (nombre, etiquetas, ingredientes...). */
export function buildSearchText(recipe) {
  const categoryName = getCategoryById(recipe.category)?.name ?? '';
  const ingredients = (recipe.ingredients ?? []).map((ingredient) => ingredient.name);
  const steps = (recipe.steps ?? []).map((step) => step.title);
  return normalizeText(
    [
      recipe.title,
      recipe.subtitle,
      recipe.description,
      categoryName,
      recipe.subcategory,
      ...(recipe.tags ?? []),
      ...ingredients,
      ...steps,
    ].join(' '),
  );
}

/** Filtra una lista de recetas por categoría y/o texto libre. */
export function filterRecipes(list, { categoryId = null, search = '' } = {}) {
  const term = normalizeText(search.trim());

  return list.filter((recipe) => {
    if (categoryId && recipe.category !== categoryId) return false;
    if (!term) return true;
    return buildSearchText(recipe).includes(term);
  });
}
