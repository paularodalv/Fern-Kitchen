#!/usr/bin/env node
/**
 * Valida el catálogo de recetas antes de compilar la web.
 *
 * Uso:
 *   npm run validate:recipes
 *
 * Comprueba:
 *  - Que todos los JSON de src/data/recipes/ se pueden leer.
 *  - Campos obligatorios, tipos y categorías válidas (mismo esquema que la web).
 *  - Que no haya ids ni slugs repetidos.
 *  - Que existan las fotografías referenciadas dentro de public/.
 *  - Que la plantilla _plantilla-receta.json siga siendo un JSON válido.
 *
 * Los errores impiden continuar (código de salida 1); los avisos no.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_RECIPE_IMAGE,
  formatIssues,
  normalizeRecipeCatalog,
  normalizeRecipeData,
} from '../src/js/recipe-schema.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const recipesDir = path.join(root, 'src', 'data', 'recipes');
const categoriesPath = path.join(root, 'src', 'data', 'categories.json');
const templatePath = path.join(root, 'src', 'data', '_plantilla-receta.json');
const publicDir = path.join(root, 'public');

function readJson(filePath) {
  const content = readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(content);
}

function issue(level, source, field, message) {
  return { level, source, field, message };
}

function publicFileExists(relativePath) {
  const clean = String(relativePath ?? '').replace(/^\.?\//, '');
  if (!clean) return false;
  const absolute = path.resolve(publicDir, clean);
  if (!absolute.startsWith(publicDir + path.sep) && absolute !== publicDir) return false;
  return existsSync(absolute) && statSync(absolute).isFile();
}

let categoryIds = [];
const issues = [];

try {
  const categoriesData = readJson(categoriesPath);
  categoryIds = (categoriesData.items ?? []).map((category) => category.id).filter(Boolean);
} catch (error) {
  issues.push(
    issue('error', 'src/data/categories.json', 'root', `No se puede leer categories.json: ${error.message}`),
  );
}

let recipeFiles = [];
try {
  recipeFiles = readdirSync(recipesDir)
    .filter((name) => name.toLowerCase().endsWith('.json') && !name.startsWith('.'))
    .sort((a, b) => a.localeCompare(b, 'es'));
} catch (error) {
  issues.push(issue('error', 'src/data/recipes', 'root', `No se puede leer la carpeta de recetas: ${error.message}`));
}

const entries = [];
for (const file of recipeFiles) {
  const filePath = path.join(recipesDir, file);
  try {
    const data = readJson(filePath);
    entries.push({ source: `src/data/recipes/${file}`, data });
  } catch (error) {
    issues.push(issue('error', `src/data/recipes/${file}`, 'root', `JSON no válido: ${error.message}`));
  }
}

// La plantilla se valida como esquema, sin comprobar que sus imágenes de ejemplo existan.
if (existsSync(templatePath)) {
  try {
    const template = readJson(templatePath);
    const { errors, warnings } = normalizeRecipeData(template, {
      source: 'src/data/_plantilla-receta.json',
      categoryIds,
    });
    issues.push(...errors, ...warnings);
  } catch (error) {
    issues.push(issue('error', 'src/data/_plantilla-receta.json', 'root', `JSON no válido: ${error.message}`));
  }
}

const { recipes, issues: catalogIssues } = normalizeRecipeCatalog(entries, {
  categoryIds,
  fallbackImage: DEFAULT_RECIPE_IMAGE,
});
issues.push(...catalogIssues);

// Comprobación de archivos de imagen referenciados.
if (!publicFileExists(DEFAULT_RECIPE_IMAGE)) {
  issues.push(
    issue('error', 'public', DEFAULT_RECIPE_IMAGE, `No existe la imagen predeterminada en public/${DEFAULT_RECIPE_IMAGE}.`),
  );
}

const rawBySource = new Map(entries.map((entry) => [entry.source, entry.data]));
for (const recipe of recipes) {
  const source = recipe.source ?? '';
  // localizar el archivo original por id/slug para saber si la imagen era explícita
  const entry = entries.find((item) => {
    const raw = item.data;
    return raw && (raw.id === recipe.id || raw.slug === recipe.slug);
  });
  if (!entry) continue;
  const raw = rawBySource.get(entry.source) ?? {};
  const sourceLabel = entry.source;

  if (typeof raw.image === 'string' && raw.image.trim()) {
    if (!publicFileExists(raw.image)) {
      issues.push(
        issue('error', sourceLabel, 'image', `No existe la fotografía principal public/${raw.image.replace(/^\.?\//, '')}.`),
      );
    }
  }

  (recipe.gallery ?? []).forEach((item, index) => {
    if (!publicFileExists(item.image)) {
      issues.push(
        issue('error', sourceLabel, `gallery[${index}].image`, `No existe la fotografía de galería public/${item.image.replace(/^\.?\//, '')}.`),
      );
    }
  });

  (recipe.steps ?? []).forEach((step, index) => {
    if (step.image && !publicFileExists(step.image)) {
      issues.push(
        issue('error', sourceLabel, `steps[${index}].image`, `No existe la fotografía del paso public/${step.image.replace(/^\.?\//, '')}.`),
      );
    }
  });

  (recipe.ingredients ?? []).forEach((ingredient, index) => {
    if (ingredient.image && !publicFileExists(ingredient.image)) {
      issues.push(
        issue('error', sourceLabel, `ingredients[${index}].image`, `No existe la fotografía del ingrediente public/${ingredient.image.replace(/^\.?\//, '')}.`),
      );
    }
  });
}

const errors = issues.filter((item) => item.level === 'error');
const warnings = issues.filter((item) => item.level === 'warning');

console.log('Validando recetas de Dulce Recetario...\n');

if (errors.length) {
  console.log(formatIssues(errors));
  console.log('');
}
if (warnings.length) {
  console.log(formatIssues(warnings));
  console.log('');
}

console.log(
  `${recipes.length} ${recipes.length === 1 ? 'receta válida' : 'recetas válidas'} de ${recipeFiles.length} archivos · ` +
    `${errors.length} ${errors.length === 1 ? 'error' : 'errores'} · ` +
    `${warnings.length} ${warnings.length === 1 ? 'aviso' : 'avisos'}`,
);

if (errors.length) {
  console.error('\nCorrige los errores antes de continuar.');
  process.exit(1);
}

console.log('¡Todo listo!');
