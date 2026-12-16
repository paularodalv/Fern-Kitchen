import { icon, doodle } from '../js/icons.js';
import { escapeHtml, normalizeText, pluralize } from '../js/format.js';
import { asset, getFeaturedRecipes } from '../js/data.js';
import { CategoryCard } from '../components/category-card.js';
import { RecipeCard } from '../components/recipe-card.js';

export function HomePage({ site, recipes, categories, categoryId = null }) {
  const activeCategory = categoryId
    ? categories.find((category) => category.id === categoryId) ?? null
    : null;
  const effectiveCategoryId = activeCategory?.id ?? null;

  const categoryMap = new Map(categories.map((category) => [category.id, category]));
  const categoryCounts = new Map(
    categories.map((category) => [
      category.id,
      recipes.filter((recipe) => recipe.category === category.id).length,
    ]),
  );

  const visibleRecipes = effectiveCategoryId
    ? recipes.filter((recipe) => recipe.category === effectiveCategoryId)
    : recipes;

  const featuredRecipes = getFeaturedRecipes();
  const hero = site.hero;
  const about = site.about;

  const countLabel = effectiveCategoryId
    ? `${pluralize(visibleRecipes.length, 'receta')} en ${activeCategory.name}`
    : `${pluralize(visibleRecipes.length, 'receta')} en el recetario`;
  const hasVisibleRecipes = visibleRecipes.length > 0;

  return `
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero__inner container">
        <div class="hero__content">
          <p class="eyebrow">${icon('sparkle')} ${escapeHtml(hero.eyebrow)}</p>
          <h1 class="hero__title" id="hero-title">
            ${escapeHtml(hero.title)}
            <span class="hero__title-accent">${escapeHtml(hero.titleAccent)}</span>
          </h1>
          <p class="hero__text">${escapeHtml(hero.description)}</p>

          <div class="hero__actions">
            <a class="btn btn--primary btn--lg" href="${escapeHtml(hero.primaryCta.href)}">
              ${escapeHtml(hero.primaryCta.label)} ${icon('arrow-right')}
            </a>
            <a class="btn btn--ghost btn--lg" href="${escapeHtml(hero.secondaryCta.href)}">
              ${escapeHtml(hero.secondaryCta.label)}
            </a>
          </div>

          <dl class="hero__stats">
            <div class="hero__stat">
              <dt>Recetas</dt>
              <dd>${recipes.length}</dd>
            </div>
            <div class="hero__stat">
              <dt>Categorías</dt>
              <dd>${categories.length}</dd>
            </div>
            <div class="hero__stat">
              <dt>Hecho en casa</dt>
              <dd>100 %</dd>
            </div>
          </dl>
        </div>

        <div class="hero__art">
          <span class="hero__blob" aria-hidden="true"></span>
          <span class="hero__doodle hero__doodle--squiggle" aria-hidden="true">${doodle('squiggle')}</span>
          <span class="hero__doodle hero__doodle--sparkles" aria-hidden="true">${doodle('sparkles-line')}</span>
          <span class="hero__doodle hero__doodle--star" aria-hidden="true">${doodle('star-doodle')}</span>
          <span class="hero__doodle hero__doodle--strawberry" aria-hidden="true">${doodle('strawberry-doodle')}</span>
          <span class="hero__doodle hero__doodle--macaron" aria-hidden="true">${doodle('macaron')}</span>
          <span class="hero__doodle hero__doodle--cupcake" aria-hidden="true">${doodle('cupcake')}</span>
          <span class="hero__doodle hero__doodle--whisk" aria-hidden="true">${doodle('whisk-doodle')}</span>
          <span class="hero__doodle hero__doodle--cake" aria-hidden="true">${doodle('cake-doodle')}</span>

          <img
            class="hero__img"
            src="${escapeHtml(asset(hero.image))}"
            alt="${escapeHtml(hero.imageAlt)}"
            width="600"
            height="480"
            fetchpriority="high"
            decoding="async"
          />

          ${hero.badges
            .map(
              (badge, index) => `
                <span class="hero__badge hero__badge--${index + 1}">
                  <span class="hero__badge-icon">${icon(badge.icon)}</span>
                  ${escapeHtml(badge.label)}
                </span>`,
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="section categories" id="categorias" aria-labelledby="categories-title">
      <div class="container">
        <header class="section__head section__head--split">
          <div>
            <p class="eyebrow">${icon('heart')} Explora por antojo</p>
            <h2 class="section__title" id="categories-title">¿Qué te apetece hoy?</h2>
          </div>
          <p class="section__lead">
            Diez rincones para ordenar el recetario: de lo dulce a lo salado, de un café con calma
            a una masa recién hecha. Elige uno y te llevo directo a sus recetas.
          </p>
        </header>

        <ul class="category-grid" role="list">
          ${categories
            .map(
              (category) => `
                <li>
                  ${CategoryCard({ category, count: categoryCounts.get(category.id) ?? 0 })}
                </li>`,
            )
            .join('')}
        </ul>
      </div>
    </section>

    ${
      featuredRecipes.length
        ? `<section class="section featured" id="destacadas" aria-labelledby="featured-title">
            <div class="container">
              <div class="featured__panel">
                <span class="featured__doodle featured__doodle--sparkles" aria-hidden="true">${doodle('sparkles-line')}</span>
                <span class="featured__doodle featured__doodle--strawberry" aria-hidden="true">${doodle('strawberry-doodle')}</span>
                <header class="section__head section__head--split">
                  <div>
                    <p class="eyebrow">${icon('star')} Selección de la casa</p>
                    <h2 class="section__title" id="featured-title">Recetas destacadas</h2>
                  </div>
                  <p class="section__lead">
                    Las que más se repiten en mi cocina: fáciles, resultonas y perfectas para
                    estrenar el recetario.
                  </p>
                </header>

                <div class="recipe-grid recipe-grid--featured">
                  ${featuredRecipes
                    .map((recipe) => RecipeCard({ recipe, category: categoryMap.get(recipe.category) }))
                    .join('')}
                </div>
              </div>
            </div>
          </section>`
        : ''
    }

    <section class="section recipes" id="recetas" aria-labelledby="recipes-title">
      <div class="container">
        <header class="section__head section__head--recipes">
          <div>
            <p class="eyebrow">${icon('whisk')} Manos a la masa</p>
            <h2 class="section__title" id="recipes-title">
              ${
                activeCategory
                  ? `Recetas de ${escapeHtml(activeCategory.name.toLowerCase())}`
                  : 'Todas las recetas'
              }
            </h2>
          </div>

          <form class="page-search" role="search" data-search-form>
            <label class="visually-hidden" for="search-page">Buscar recetas por nombre o ingrediente</label>
            <span class="page-search__icon">${icon('search')}</span>
            <input
              class="page-search__input"
              id="search-page"
              type="search"
              name="q"
              placeholder="Buscar por nombre o ingrediente…"
              autocomplete="off"
              data-search-input
            />
          </form>
        </header>

        <nav class="chip-row" aria-label="Filtrar recetas por categoría">
          <a class="chip ${!effectiveCategoryId ? 'is-active' : ''}" href="#/recetas" ${!effectiveCategoryId ? 'aria-current="true"' : ''}>Todas</a>
          ${categories
            .map(
              (category) => `
                <a
                  class="chip ${category.id === effectiveCategoryId ? 'is-active' : ''}"
                  href="#/recetas?categoria=${encodeURIComponent(category.id)}"
                  ${category.id === effectiveCategoryId ? 'aria-current="true"' : ''}
                >${escapeHtml(category.name)}</a>`,
            )
            .join('')}
        </nav>

        <p
          class="recipes__count"
          data-result-count
          data-base-text="${escapeHtml(countLabel)}"
          aria-live="polite"
        >
          ${escapeHtml(countLabel)}
        </p>

        <div class="recipe-grid" data-recipe-grid ${hasVisibleRecipes ? '' : 'hidden'}>
          ${visibleRecipes
            .map((recipe) => RecipeCard({ recipe, category: categoryMap.get(recipe.category) }))
            .join('')}
        </div>

        <div class="empty-state" data-empty ${hasVisibleRecipes ? 'hidden' : ''}>
          <span class="empty-state__icon" aria-hidden="true">${icon('bowl')}</span>
          <h3 class="empty-state__title" data-empty-title>Todavía no hay recetas aquí</h3>
          <p class="empty-state__text" data-empty-text>
            Esta categoría está esperando su primera receta. Mientras tanto, puedes volver a ver
            todas las que ya están listas.
          </p>
          <a class="btn btn--secondary" href="#/recetas" data-empty-link>
            ${icon('arrow-left')} <span data-empty-cta>Todas las recetas</span>
          </a>
        </div>
      </div>
    </section>

    <section class="section about" id="sobre" aria-labelledby="about-title">
      <div class="container">
        <div class="about__inner">
          <div class="about__content">
            <p class="eyebrow">${icon('sparkle')} ${escapeHtml(about.eyebrow)}</p>
            <h2 class="section__title" id="about-title">${escapeHtml(about.title)}</h2>
            ${about.paragraphs
              .map((paragraph) => `<p class="about__text">${escapeHtml(paragraph)}</p>`)
              .join('')}
          </div>

          <ul class="about__highlights" role="list">
            ${about.highlights
              .map(
                (highlight) => `
                  <li class="highlight-card">
                    <span class="highlight-card__icon">${icon(highlight.icon)}</span>
                    <div>
                      <h3 class="highlight-card__title">${escapeHtml(highlight.title)}</h3>
                      <p class="highlight-card__text">${escapeHtml(highlight.text)}</p>
                    </div>
                  </li>`,
              )
              .join('')}
          </ul>
        </div>
      </div>
    </section>
  `;
}

/**
 * Filtra en directo las tarjetas de «Todas las recetas».
 * - `categoryId`: categoría activa (se corresponde con `?categoria=`).
 * - `search`: texto libre del buscador (cabecera o sección).
 */
export function applyHomeFilters(root, { categoryId = null, search = '' } = {}) {
  const grid = root.querySelector('[data-recipe-grid]');
  const empty = root.querySelector('[data-empty]');
  const count = root.querySelector('[data-result-count]');
  const emptyTitle = root.querySelector('[data-empty-title]');
  const emptyText = root.querySelector('[data-empty-text]');
  const emptyCta = root.querySelector('[data-empty-cta]');
  if (!grid || !empty || !count) return;

  const cards = Array.from(grid.querySelectorAll('[data-recipe-card]'));
  const total = cards.length;
  const rawTerm = search.trim();
  const term = normalizeText(rawTerm);
  const baseText = count.dataset.baseText ?? '';

  let visible = 0;
  cards.forEach((card) => {
    const inCategory = !categoryId || card.dataset.category === categoryId;
    const matchesSearch = !term || (card.dataset.search ?? '').includes(term);
    const matches = inCategory && matchesSearch;
    card.hidden = !matches;
    if (matches) visible += 1;
  });

  const hasResults = visible > 0;
  grid.hidden = !hasResults;
  empty.hidden = hasResults;

  if (hasResults) {
    count.textContent = term ? `${visible} de ${pluralize(total, 'receta')}` : baseText;
    return;
  }

  count.textContent = pluralize(0, 'receta');

  if (emptyTitle) {
    emptyTitle.textContent = term
      ? 'Sin resultados para tu búsqueda'
      : 'Todavía no hay recetas aquí';
  }

  if (emptyText) {
    emptyText.textContent = term
      ? `No encuentro ninguna receta que coincida con «${rawTerm}». Prueba con otro nombre o ingrediente.`
      : 'Esta categoría está esperando su primera receta. Mientras tanto, puedes volver a ver todas las que ya están listas.';
  }

  if (emptyCta) {
    emptyCta.textContent = term ? 'Limpiar búsqueda' : 'Todas las recetas';
  }
}
