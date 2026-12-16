import siteData from '../data/site.json';
import categoriesData from '../data/categories.json';
import { normalizeText } from './format.js';

// Cada receta es un JSON independiente dentro de src/data/recipes/.
// Al añadir un archivo nuevo, Vite lo incluye automáticamente en el build.
const recipeFiles = import.meta.glob('../data/recipes/*.json', {
  eager: true,
  import: 'default',
});

function slugify(value = '') {
  return normalizeText(value)
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeRecipe(recipe) {
  const normalized = {
    rating: 0,
    prepMinutes: 0,
    cookMinutes: 0,
    tags: [],
    featured: false,
    ingredients: [],
    steps: [],
    tips: [],
    observations: [],
    allergens: [],
    utensils: [],
    personalNotes: '',
    ...recipe,
  };

  // Compatibilidad con recetas antiguas que solo tenían `notes` y `timeMinutes`.
  if (!normalized.tips?.length && recipe.notes?.length) {
    normalized.tips = recipe.notes;
  }
  if (!normalized.timeMinutes) {
    normalized.timeMinutes = Number(normalized.prepMinutes) + Number(normalized.cookMinutes);
  }

  // Cada receta se identifica por su slug; si falta `id`, se genera del título.
  normalized.id = recipe.id ? String(recipe.id) : slugify(recipe.title);

  return normalized;
}

const recipes = Object.values(recipeFiles)
  .map(normalizeRecipe)
  .sort((a, b) => a.title.localeCompare(b.title, 'es'));

export const site = siteData;
export const categories = categoriesData.items;

export function getRecipes() {
  return recipes;
}

export function getRecipeById(id) {
  return recipes.find((recipe) => recipe.id === id) ?? null;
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
  return normalizeText(
    [recipe.title, recipe.subtitle, categoryName, ...(recipe.tags ?? []), ...ingredients].join(' '),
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
