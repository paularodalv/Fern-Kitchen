import { icon, doodle } from '../js/icons.js';
import { escapeHtml, pluralize } from '../js/format.js';
import { RecipeCard } from '../components/recipe-card.js';

export function FavoritesPage({ recipes, categories, totalRecipes = 0 }) {
  const categoryMap = new Map(categories.map((category) => [category.id, category]));
  const hasFavorites = recipes.length > 0;
  const countLabel = pluralize(recipes.length, 'receta guardada', 'recetas guardadas');

  return `
    <section class="page-head page-head--favorites" aria-labelledby="favorites-title">
      <span class="page-head__doodle page-head__doodle--1" aria-hidden="true">${doodle('squiggle')}</span>
      <span class="page-head__doodle page-head__doodle--2" aria-hidden="true">${doodle('strawberry-doodle')}</span>
      <div class="container page-head__inner">
        <span class="page-head__art" aria-hidden="true">${icon('heart')}</span>
        <p class="eyebrow">${icon('sparkle')} Tu cuaderno</p>
        <h1 class="page-head__title" id="favorites-title">Recetas favoritas</h1>
        <p class="page-head__text">
          Las recetas que has guardado con el corazón, siempre a mano para volver a cocinarlas.
          Se recuerdan en este navegador, sin cuentas ni registros.
        </p>
      </div>
    </section>

    <section class="section favorites" aria-labelledby="favorites-list-title">
      <div class="container">
        <div class="favorites__bar">
          <div>
            <h2 class="favorites__count" id="favorites-list-title">${escapeHtml(hasFavorites ? countLabel : 'Sin favoritos todavía')}</h2>
            <p class="favorites__hint">
              ${
                hasFavorites
                  ? `De ${pluralize(totalRecipes, 'receta')} en el recetario. Pulsa el corazón de una tarjeta para quitar o añadir recetas.`
                  : 'Pulsa el corazón de cualquier receta para verla aquí.'
              }
            </p>
          </div>
          <a class="btn btn--ghost" href="#/recetas">${icon('arrow-right')} Seguir explorando</a>
        </div>

        ${
          hasFavorites
            ? `<div class="recipe-grid">
                ${recipes
                  .map((recipe) => RecipeCard({ recipe, category: categoryMap.get(recipe.category) }))
                  .join('')}
              </div>`
            : `<div class="empty-state empty-state--favorites">
                <span class="empty-state__icon empty-state__icon--heart" aria-hidden="true">${icon('heart')}</span>
                <h2 class="empty-state__title">Tu lista de favoritos está esperando recetas</h2>
                <p class="empty-state__text">
                  Cuando una receta te guste, pulsa su corazón y quedará guardada aquí para la próxima vez.
                </p>
                <a class="btn btn--primary" href="#/recetas">Descubrir recetas ${icon('arrow-right')}</a>
              </div>`
        }
      </div>
    </section>
  `;
}
