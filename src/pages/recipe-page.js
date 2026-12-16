import { icon } from '../js/icons.js';
import { escapeHtml, formatRating, formatTime } from '../js/format.js';
import { asset } from '../js/data.js';

export function RecipePage({ recipe, category }) {
  const categoryName = category?.name ?? 'Receta';
  const categoryAccent = ['peach', 'pink', 'butter', 'berry', 'cream'].includes(category?.accent)
    ? category.accent
    : 'peach';
  const servings = `${recipe.servings} ${recipe.servingsLabel ?? 'porciones'}`;
  const ingredients = recipe.ingredients ?? [];
  const steps = recipe.steps ?? [];
  const notes = recipe.notes ?? [];

  return `
    <article class="recipe" data-category="${escapeHtml(recipe.category)}">
      <header class="recipe-hero recipe-hero--${categoryAccent}">
        <div class="container recipe-hero__top">
          <a class="round-btn" href="#/recetas" aria-label="Volver a todas las recetas">${icon('arrow-left')}</a>
          <span class="pill pill--category">${icon(category?.icon ?? 'bowl')} ${escapeHtml(categoryName)}</span>
        </div>

        <div class="recipe-hero__figure">
          <span class="recipe-hero__blob" aria-hidden="true"></span>
          <img
            class="recipe-hero__img"
            src="${escapeHtml(asset(recipe.image))}"
            alt="${escapeHtml(recipe.imageAlt ?? recipe.title)}"
            width="600"
            height="480"
            fetchpriority="high"
            decoding="async"
          />
        </div>
      </header>

      <div class="container recipe__body">
        <header class="recipe__intro">
          <h1 class="recipe__title">${escapeHtml(recipe.title)}</h1>
          <p class="recipe__subtitle">${escapeHtml(recipe.subtitle)}</p>

          ${
            recipe.tags?.length
              ? `<ul class="tag-row" role="list" aria-label="Etiquetas de la receta">
                  ${recipe.tags.map((tag) => `<li class="tag">${escapeHtml(tag)}</li>`).join('')}
                </ul>`
              : ''
          }

          <ul class="recipe-meta" role="list" aria-label="Datos rápidos de la receta">
            <li class="recipe-meta__item recipe-meta__item--rating">
              ${icon('star')}
              <span class="recipe-meta__value">${formatRating(recipe.rating)}</span>
              <span class="visually-hidden">sobre 5</span>
            </li>
            <li class="recipe-meta__item">${icon('clock')}<span>${escapeHtml(formatTime(recipe.timeMinutes))}</span></li>
            <li class="recipe-meta__item">${icon('whisk')}<span>Dificultad ${escapeHtml(recipe.difficulty ?? 'Fácil')}</span></li>
            <li class="recipe-meta__item">${icon('users')}<span>${escapeHtml(servings)}</span></li>
          </ul>
        </header>

        <section class="recipe-panel" aria-labelledby="ingredients-title">
          <div class="recipe-panel__head">
            <h2 class="recipe-panel__title" id="ingredients-title">Ingredientes</h2>
            <span class="pill pill--soft">${icon('users')} Para ${escapeHtml(servings)}</span>
          </div>

          <ul class="ingredient-grid" role="list">
            ${ingredients
              .map(
                (ingredient) => `
                  <li class="ingredient-card">
                    <span class="ingredient-card__icon">${icon(ingredient.icon ?? 'bowl')}</span>
                    <span class="ingredient-card__name">${escapeHtml(ingredient.name)}</span>
                    <span class="ingredient-card__amount">${escapeHtml(ingredient.amount)}</span>
                  </li>`,
              )
              .join('')}
          </ul>
        </section>

        <div class="recipe__columns">
          <section class="recipe-panel" aria-labelledby="steps-title">
            <div class="recipe-panel__head">
              <h2 class="recipe-panel__title" id="steps-title">Elaboración</h2>
              <span class="pill pill--soft">${icon('clock')} ${escapeHtml(formatTime(recipe.timeMinutes))}</span>
            </div>

            <p class="recipe-panel__lead">${escapeHtml(recipe.description)}</p>

            <ol class="step-list">
              ${steps
                .map(
                  (step, index) => `
                    <li class="step">
                      <span class="step__number" aria-hidden="true">${index + 1}</span>
                      <div class="step__content">
                        <h3 class="step__title">${escapeHtml(step.title)}</h3>
                        <p class="step__text">${escapeHtml(step.text)}</p>
                      </div>
                    </li>`,
                )
                .join('')}
            </ol>
          </section>

          <aside class="recipe__aside" aria-label="Consejos y notas">
            ${
              notes.length
                ? `<section class="notes-card">
                    <h2 class="notes-card__title">${icon('sparkles')} Consejos de cocina</h2>
                    <ul class="notes-card__list" role="list">
                      ${notes.map((note) => `<li>${escapeHtml(note)}</li>`).join('')}
                    </ul>
                  </section>`
                : ''
            }

            <div class="back-card">
              <p class="back-card__text">
                ¿Te ha gustado esta receta? Vuelve al recetario y descubre qué más se está cocinando.
              </p>
              <a class="btn btn--secondary" href="#/recetas">${icon('arrow-left')} Todas las recetas</a>
            </div>
          </aside>
        </div>
      </div>
    </article>
  `;
}
