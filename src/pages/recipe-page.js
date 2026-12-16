import { icon, doodle } from '../js/icons.js';
import { escapeHtml, formatDate, formatRating, formatTime, normalizeText } from '../js/format.js';
import { asset, DEFAULT_RECIPE_IMAGE } from '../js/data.js';
import { isFavorite } from '../js/favorites.js';

/* --------------------------------------------------------------------------
   Formato de cantidades, unidades y precios
   -------------------------------------------------------------------------- */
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
  rama: ['rama', 'ramas'],
  varita: ['varita', 'varitas'],
  diente: ['diente', 'dientes'],
  hoja: ['hoja', 'hojas'],
  loncha: ['loncha', 'lonchas'],
  sobre: ['sobre', 'sobres'],
  pastilla: ['pastilla', 'pastillas'],
  puñado: ['puñado', 'puñados'],
};

const INVARIABLE_UNITS = new Set(['g', 'mg', 'kg', 'ml', 'cl', 'dl', 'l']);

function formatUnit(unit, quantity) {
  const clean = String(unit ?? '').trim();
  if (!clean) return '';

  const lower = normalizeText(clean);
  const forms = UNIT_FORMS[lower];
  if (forms) return Math.abs(quantity) === 1 ? forms[0] : forms[1];
  if (INVARIABLE_UNITS.has(lower)) return clean;

  if (Math.abs(quantity) === 1) return clean;
  if (/z$/.test(clean)) return `${clean.slice(0, -1)}ces`;
  if (/[aeiouáéíóú]$/i.test(clean)) return `${clean}s`;
  return `${clean}es`;
}

function formatNumberQuantity(value) {
  const rounded = Math.round((value + Number.EPSILON) * 100) / 100;
  return Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toLocaleString('es-ES', { maximumFractionDigits: 2 });
}

function formatAmount(quantity, unit) {
  const unitText = formatUnit(unit, quantity);
  return `${formatNumberQuantity(quantity)}${unitText ? ` ${unitText}` : ''}`;
}

function normalizeIngredient(ingredient = {}) {
  let quantity = null;
  let unit = ingredient.unit ?? '';

  if (typeof ingredient.quantity === 'number' && Number.isFinite(ingredient.quantity)) {
    quantity = ingredient.quantity;
  } else if (typeof ingredient.amount === 'string' && !/al gusto/i.test(ingredient.amount)) {
    // Compatibilidad: si una receta antigua solo trae "amount": "200 g",
    // se intenta separar la cantidad numérica del resto para poder escalarla.
    const match = ingredient.amount.trim().match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
    if (match && Number(match[1].replace(',', '.')) > 0) {
      quantity = Number(match[1].replace(',', '.'));
      unit = match[2].trim();
    }
  }

  const scalable = typeof quantity === 'number' && quantity > 0;
  const originalAmount = scalable
    ? ingredient.amount || formatAmount(quantity, unit)
    : ingredient.amount || 'Al gusto';

  return { ...ingredient, quantity, unit, scalable, originalAmount };
}

function formatPrice(value) {
  if (value === null || value === undefined || value === '') return '';
  const price = Number(value);
  if (!Number.isFinite(price) || price <= 0) return '';
  return price.toLocaleString('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function getServingsLabel(recipe, count) {
  if (count === 1) {
    if (recipe.servingsOne) return recipe.servingsOne;
    const plural = recipe.servingsLabel ?? 'porciones';
    if (/iones$/i.test(plural)) return `${plural.slice(0, -5)}ión`;
    return plural.endsWith('s') ? plural.slice(0, -1) : plural;
  }
  return recipe.servingsLabel ?? 'porciones';
}

/* --------------------------------------------------------------------------
   Plantilla única de ficha de receta
   -------------------------------------------------------------------------- */
function renderInfoCard({ tone, iconName, title, content }) {
  return `
    <article class="info-card info-card--${tone}">
      <h3 class="info-card__title">
        <span class="info-card__icon">${icon(iconName)}</span>
        ${escapeHtml(title)}
      </h3>
      <div class="info-card__body">${content}</div>
    </article>
  `;
}

function renderInfoList(items) {
  return `<ul class="info-list" role="list">${items
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('')}</ul>`;
}

function renderInfoChips(items) {
  return `<ul class="info-chips" role="list">${items
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('')}</ul>`;
}

function renderAdditionalInfo(recipe) {
  const cards = [];

  if (recipe.tips?.length) {
    cards.push(
      renderInfoCard({
        tone: 'tips',
        iconName: 'sparkles',
        title: 'Consejos',
        content: renderInfoList(recipe.tips),
      }),
    );
  }

  if (recipe.observations?.length) {
    cards.push(
      renderInfoCard({
        tone: 'observations',
        iconName: 'info',
        title: 'Observaciones',
        content: renderInfoList(recipe.observations),
      }),
    );
  }

  if (recipe.conservation) {
    cards.push(
      renderInfoCard({
        tone: 'conservation',
        iconName: 'snowflake',
        title: 'Conservación',
        content: `<p>${escapeHtml(recipe.conservation)}</p>`,
      }),
    );
  }

  // Solo se muestran los apartados opcionales que tienen contenido real.
  const allergens = recipe.allergens ?? [];
  if (allergens.length) {
    cards.push(
      renderInfoCard({
        tone: 'allergens',
        iconName: 'alert',
        title: 'Alérgenos',
        content: renderInfoChips(allergens),
      }),
    );
  }

  if (recipe.utensils?.length) {
    cards.push(
      renderInfoCard({
        tone: 'utensils',
        iconName: 'utensils',
        title: 'Utensilios necesarios',
        content: renderInfoList(recipe.utensils),
      }),
    );
  }

  if (recipe.personalNotes) {
    cards.push(
      renderInfoCard({
        tone: 'notes',
        iconName: 'note',
        title: 'Notas personales',
        content: `<p>${escapeHtml(recipe.personalNotes)}</p>`,
      }),
    );
  }

  return cards.join('');
}

export function RecipePage({ recipe, category }) {
  const categoryName = category?.name ?? 'Receta';
  const favorite = isFavorite(recipe.id);
  const ingredients = (recipe.ingredients ?? []).map(normalizeIngredient);
  const steps = recipe.steps ?? [];

  const baseServings = Math.max(1, Number(recipe.servings) || 1);
  const minServings = 1;
  const maxServings = Math.max(12, baseServings * 4);
  const baseLabel = getServingsLabel(recipe, baseServings);

  const hasRating = Number(recipe.rating) > 0;
  const prepText = Number(recipe.prepMinutes) > 0 ? formatTime(recipe.prepMinutes) : '';
  const cookText = Number(recipe.cookMinutes) > 0 ? formatTime(recipe.cookMinutes) : '';
  const totalTime = formatTime(recipe.timeMinutes || Number(recipe.prepMinutes) + Number(recipe.cookMinutes));
  const price = formatPrice(recipe.approxPrice);
  const subcategory = recipe.subcategory ?? '';
  const gallery = recipe.gallery ?? [];
  const createdLabel = formatDate(recipe.createdAt);
  const additionalInfo = renderAdditionalInfo(recipe);
  const hasAdditionalInfo = Boolean(additionalInfo.trim());

  const facts = [
    hasRating
      ? `<li class="recipe-fact recipe-fact--rating">
          <span class="recipe-fact__icon">${icon('star')}</span>
          <span class="recipe-fact__text">
            <span class="recipe-fact__label">Valoración</span>
            <strong class="recipe-fact__value">${formatRating(recipe.rating)}<span class="recipe-fact__max"> / 5</span></strong>
          </span>
        </li>`
      : '',
    totalTime
      ? `<li class="recipe-fact">
          <span class="recipe-fact__icon">${icon('clock')}</span>
          <span class="recipe-fact__text">
            <span class="recipe-fact__label">Tiempo total</span>
            <strong class="recipe-fact__value">${escapeHtml(totalTime)}</strong>
          </span>
        </li>`
      : '',
    prepText
      ? `<li class="recipe-fact">
          <span class="recipe-fact__icon">${icon('whisk')}</span>
          <span class="recipe-fact__text">
            <span class="recipe-fact__label">Preparación</span>
            <strong class="recipe-fact__value">${escapeHtml(prepText)}</strong>
          </span>
        </li>`
      : '',
    cookText
      ? `<li class="recipe-fact">
          <span class="recipe-fact__icon">${icon('flame')}</span>
          <span class="recipe-fact__text">
            <span class="recipe-fact__label">Cocción</span>
            <strong class="recipe-fact__value">${escapeHtml(cookText)}</strong>
          </span>
        </li>`
      : '',
  ]
    .filter(Boolean)
    .join('');

  const factsBlock = facts
    ? `<ul class="recipe-facts" role="list" aria-label="Datos principales de la receta">${facts}</ul>`
    : '';

  const tags = recipe.tags?.length
    ? `<ul class="tag-row" role="list" aria-label="Etiquetas de la receta">
        ${recipe.tags.map((tag) => `<li class="tag">${escapeHtml(tag)}</li>`).join('')}
      </ul>`
    : '';

  return `
    <article
      class="recipe"
      id="receta"
      data-recipe-id="${escapeHtml(recipe.id)}"
      data-category="${escapeHtml(recipe.category)}"
      data-base-servings="${baseServings}"
      data-servings="${baseServings}"
      data-min-servings="${minServings}"
      data-max-servings="${maxServings}"
      data-servings-one="${escapeHtml(getServingsLabel(recipe, 1))}"
      data-servings-label="${escapeHtml(recipe.servingsLabel ?? 'porciones')}"
    >
      <header class="recipe-hero">
        <div class="container recipe-hero__top">
          <a class="round-btn round-btn--back" href="#/recetas" data-recipe-back aria-label="Volver a las recetas">
            ${icon('arrow-left')}
          </a>
          <button
            class="round-btn round-btn--fav${favorite ? ' is-active' : ''}"
            type="button"
            data-favorite-toggle
            data-recipe-id="${escapeHtml(recipe.id)}"
            aria-pressed="${favorite}"
            aria-label="${favorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}: ${escapeHtml(recipe.title)}"
          >
            ${icon('heart')}
          </button>
        </div>

        <div class="recipe-hero__stage">
          <span class="recipe-hero__arch" aria-hidden="true"></span>
          <span class="recipe-hero__doodle recipe-hero__doodle--left" aria-hidden="true">${doodle('sparkles-line')}</span>
          <span class="recipe-hero__doodle recipe-hero__doodle--right" aria-hidden="true">${doodle('star-doodle')}</span>
          <img
            class="recipe-hero__img"
            src="${escapeHtml(asset(recipe.image))}"
            data-fallback-image="${escapeHtml(asset(DEFAULT_RECIPE_IMAGE))}"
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
          <div class="recipe__eyebrow">
            <span class="pill pill--category recipe__category">
              ${icon(category?.icon ?? 'bowl')} ${escapeHtml(categoryName)}
            </span>
            ${
              subcategory
                ? `<span class="pill pill--soft recipe__subcategory">${icon('whisk')} ${escapeHtml(subcategory)}</span>`
                : ''
            }
          </div>
          <h1 class="recipe__title">${escapeHtml(recipe.title)}</h1>
          ${
            recipe.subtitle
              ? `<p class="recipe__subtitle">${escapeHtml(recipe.subtitle)}</p>`
              : ''
          }
          ${tags}

          ${factsBlock}

          <div class="recipe-controls">
            ${
              price
                ? `<span class="price-chip" aria-label="Precio aproximado">
                    <span class="price-chip__label">Precio aprox.</span>
                    <strong class="price-chip__value">${escapeHtml(price)}</strong>
                  </span>`
                : ''
            }
            <div class="servings-stepper" role="group" aria-label="Ajustar raciones">
              <button
                class="servings-stepper__btn"
                type="button"
                data-servings-step="-1"
                aria-label="Reducir raciones"
                ${baseServings <= minServings ? 'disabled' : ''}
              >
                ${icon('minus')}
              </button>
              <span class="servings-stepper__display" aria-live="polite">
                <strong data-servings-value>${baseServings}</strong>
                <span data-servings-label>${escapeHtml(baseLabel)}</span>
              </span>
              <button
                class="servings-stepper__btn"
                type="button"
                data-servings-step="1"
                aria-label="Aumentar raciones"
                ${baseServings >= maxServings ? 'disabled' : ''}
              >
                ${icon('plus')}
              </button>
            </div>
          </div>
          ${
            createdLabel
              ? `<p class="recipe__date">${icon('clock')} Creada el ${escapeHtml(createdLabel)}</p>`
              : ''
          }
        </header>

        <section class="recipe-panel recipe-panel--ingredients" aria-labelledby="ingredients-title">
          <div class="recipe-panel__head">
            <h2 class="recipe-panel__title" id="ingredients-title">Ingredientes</h2>
            <span class="pill pill--soft" data-servings-total>
              ${icon('users')} Para
              <span data-servings-total-value>${baseServings}</span>
              <span data-servings-total-label>${escapeHtml(baseLabel)}</span>
            </span>
          </div>

          <ul class="ingredient-grid" role="list">
            ${ingredients
              .map((ingredient) => {
                const initialAmount = ingredient.scalable
                  ? formatAmount(ingredient.quantity, ingredient.unit)
                  : ingredient.originalAmount;

                return `
                  <li
                    class="ingredient-card"
                    data-ingredient
                    data-quantity="${ingredient.scalable ? ingredient.quantity : ''}"
                    data-unit="${escapeHtml(ingredient.unit ?? '')}"
                    data-scalable="${ingredient.scalable}"
                  >
                    <span class="ingredient-card__media">
                      ${
                        ingredient.image
                          ? `<img
                              class="ingredient-card__img"
                              src="${escapeHtml(asset(ingredient.image))}"
                              alt=""
                              width="64"
                              height="64"
                              loading="lazy"
                              decoding="async"
                            />`
                          : `<span class="ingredient-card__icon">${icon(ingredient.icon ?? 'bowl')}</span>`
                      }
                    </span>
                    <span class="ingredient-card__name">${escapeHtml(ingredient.name)}</span>
                    ${
                      ingredient.note
                        ? `<span class="ingredient-card__note">${escapeHtml(ingredient.note)}</span>`
                        : ''
                    }
                    <span class="ingredient-card__amount" data-ingredient-amount>${escapeHtml(initialAmount)}</span>
                    ${
                      ingredient.scalable
                        ? `<span class="ingredient-card__original" data-ingredient-original>Original: ${escapeHtml(ingredient.originalAmount)}</span>`
                        : ''
                    }
                  </li>
                `;
              })
              .join('')}
          </ul>
        </section>

        ${
          gallery.length
            ? `<section class="recipe-panel recipe-panel--gallery" aria-labelledby="gallery-title">
                <div class="recipe-panel__head">
                  <h2 class="recipe-panel__title" id="gallery-title">Galería</h2>
                </div>
                <ul class="gallery-grid" role="list">
                  ${gallery
                    .map(
                      (item) => `
                        <li class="gallery-item">
                          <figure class="gallery-figure">
                            <img
                              class="gallery-img"
                              src="${escapeHtml(asset(item.image))}"
                              data-fallback-image="${escapeHtml(asset(DEFAULT_RECIPE_IMAGE))}"
                              alt="${escapeHtml(item.alt ?? recipe.title)}"
                              width="600"
                              height="480"
                              loading="lazy"
                              decoding="async"
                            />
                            ${
                              item.alt
                                ? `<figcaption class="gallery-caption">${escapeHtml(item.alt)}</figcaption>`
                                : ''
                            }
                          </figure>
                        </li>
                      `,
                    )
                    .join('')}
                </ul>
              </section>`
            : ''
        }

        <div class="recipe-columns${hasAdditionalInfo ? '' : ' recipe-columns--single'}">
          <section class="recipe-panel recipe-panel--steps" aria-labelledby="steps-title">
            <div class="recipe-panel__head">
              <h2 class="recipe-panel__title" id="steps-title">Elaboración</h2>
              ${totalTime ? `<span class="pill pill--soft">${icon('clock')} ${escapeHtml(totalTime)}</span>` : ''}
            </div>

            ${
              recipe.description
                ? `<p class="recipe-panel__lead">${escapeHtml(recipe.description)}</p>`
                : ''
            }

            <ol class="step-list">
              ${steps
                .map(
                  (step, index) => `
                    <li class="step">
                      <span class="step__number" aria-hidden="true">${index + 1}</span>
                      <div class="step__content">
                        <h3 class="step__title">${escapeHtml(step.title)}</h3>
                        <p class="step__text">${escapeHtml(step.text)}</p>
                        ${
                          step.image
                            ? `<figure class="step__figure">
                                <img
                                  class="step__img"
                                  src="${escapeHtml(asset(step.image))}"
                                  alt="${escapeHtml(step.imageAlt ?? `Paso ${index + 1}: ${step.title}`)}"
                                  loading="lazy"
                                  decoding="async"
                                />
                              </figure>`
                            : ''
                        }
                      </div>
                    </li>
                  `,
                )
                .join('')}
            </ol>
          </section>

          ${
            hasAdditionalInfo
              ? `<aside class="recipe__aside" aria-label="Información adicional">
                  <section class="recipe-panel recipe-panel--extra" aria-labelledby="extra-title">
                    <div class="recipe-panel__head">
                      <h2 class="recipe-panel__title" id="extra-title">Información adicional</h2>
                    </div>
                    <div class="info-grid">
                      ${additionalInfo}
                    </div>
                  </section>
                </aside>`
              : ''
          }
        </div>

        <section class="recipe-actions" aria-label="Acciones de la receta">
          <div class="recipe-actions__buttons">
            <button
              class="btn btn--secondary recipe-action${favorite ? ' is-active' : ''}"
              type="button"
              data-favorite-toggle
              data-recipe-id="${escapeHtml(recipe.id)}"
              aria-pressed="${favorite}"
            >
              <span class="recipe-action__icon">${icon('heart')}</span>
              <span data-favorite-label>${favorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}</span>
            </button>
            <button class="btn btn--ghost recipe-action" type="button" data-print-recipe>
              <span class="recipe-action__icon">${icon('print')}</span>
              Imprimir receta
            </button>
            <button
              class="btn btn--primary recipe-action"
              type="button"
              data-share-recipe
              data-recipe-id="${escapeHtml(recipe.id)}"
            >
              <span class="recipe-action__icon">${icon('share')}</span>
              Compartir receta
            </button>
            <a class="btn btn--ghost recipe-action" href="#/">
              <span class="recipe-action__icon">${icon('home')}</span>
              Volver al inicio
            </a>
          </div>
          <p class="recipe-feedback" data-share-feedback role="status" aria-live="polite"></p>
        </section>
      </div>
    </article>
  `;
}

/* --------------------------------------------------------------------------
   Selector de raciones: actualiza ingredientes, etiquetas y botones
   -------------------------------------------------------------------------- */
export function updateRecipeServings(article, requestedServings) {
  if (!article) return;

  const base = Math.max(1, Number(article.dataset.baseServings) || 1);
  const min = Math.max(1, Number(article.dataset.minServings) || 1);
  const max = Math.max(base, Number(article.dataset.maxServings) || base * 4);
  const raw = Number(requestedServings);
  const next = Math.min(max, Math.max(min, Number.isFinite(raw) ? Math.round(raw) : base));
  const factor = next / base;

  article.dataset.servings = String(next);

  article.querySelectorAll('[data-servings-value], [data-servings-total-value]').forEach((node) => {
    node.textContent = String(next);
  });

  const singularLabel = article.dataset.servingsOne || '';
  const pluralLabel = article.dataset.servingsLabel || '';
  const label = next === 1 ? singularLabel : pluralLabel;
  article.querySelectorAll('[data-servings-label], [data-servings-total-label]').forEach((node) => {
    node.textContent = label;
  });

  article.querySelectorAll('[data-servings-step]').forEach((button) => {
    const delta = Number(button.dataset.servingsStep);
    button.disabled = delta < 0 ? next <= min : next >= max;
  });

  article.querySelectorAll('[data-ingredient][data-scalable="true"]').forEach((card) => {
    const quantity = Number(card.dataset.quantity);
    if (!Number.isFinite(quantity) || quantity <= 0) return;
    const amount = card.querySelector('[data-ingredient-amount]');
    if (amount) amount.textContent = formatAmount(quantity * factor, card.dataset.unit ?? '');
  });
}
