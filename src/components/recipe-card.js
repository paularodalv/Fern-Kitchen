import { icon } from '../js/icons.js';
import { escapeHtml, formatRating, formatTime } from '../js/format.js';
import { asset, buildSearchText, DEFAULT_RECIPE_IMAGE } from '../js/data.js';
import { isFavorite } from '../js/favorites.js';

export function RecipeCard({ recipe, category }) {
  const categoryName = category?.name ?? 'Receta';
  const servings = `${recipe.servings} ${recipe.servingsLabel ?? 'porciones'}`;
  const favorite = isFavorite(recipe.id);
  const rating = Number(recipe.rating) > 0;

  return `
    <article
      class="recipe-card"
      data-recipe-card
      data-recipe-id="${escapeHtml(recipe.id)}"
      data-category="${escapeHtml(recipe.category)}"
      data-search="${escapeHtml(buildSearchText(recipe))}"
    >
      <div class="recipe-card__media">
        <img
          class="recipe-card__img"
          src="${escapeHtml(asset(recipe.image))}"
          data-fallback-image="${escapeHtml(asset(DEFAULT_RECIPE_IMAGE))}"
          alt="${escapeHtml(recipe.imageAlt ?? recipe.title)}"
          width="600"
          height="480"
          loading="lazy"
          decoding="async"
        />
        <span class="recipe-card__category">${escapeHtml(categoryName)}</span>
        <button
          class="fav-btn ${favorite ? 'is-active' : ''}"
          type="button"
          data-favorite-toggle
          data-recipe-id="${escapeHtml(recipe.id)}"
          aria-pressed="${favorite}"
          aria-label="${favorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}: ${escapeHtml(recipe.title)}"
        >
          ${icon('heart')}
        </button>
        ${
          rating
            ? `<span class="recipe-card__rating" aria-label="Valoración: ${formatRating(recipe.rating)} de 5">
                ${icon('star')}
                <span aria-hidden="true">${formatRating(recipe.rating)}</span>
              </span>`
            : ''
        }
      </div>

      <div class="recipe-card__body">
        <h3 class="recipe-card__title">
          <a class="recipe-card__title-link" href="#/receta/${encodeURIComponent(recipe.slug)}">
            ${escapeHtml(recipe.title)}
          </a>
        </h3>
        <p class="recipe-card__subtitle">${escapeHtml(recipe.subtitle)}</p>

        <div class="recipe-card__meta">
          <span class="meta-item">${icon('clock')}<span>${escapeHtml(formatTime(recipe.timeMinutes))}</span></span>
          <span class="meta-item">${icon('users')}<span>${escapeHtml(servings)}</span></span>
          <span class="recipe-card__go" aria-hidden="true">${icon('arrow-right')}</span>
        </div>
      </div>
    </article>
  `;
}
