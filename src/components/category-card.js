import { icon } from '../js/icons.js';
import { escapeHtml, pluralize } from '../js/format.js';

const ACCENTS = ['peach', 'pink', 'butter', 'berry', 'cream'];

export function CategoryCard({ category, count = 0 }) {
  const accent = ACCENTS.includes(category.accent) ? category.accent : 'peach';

  return `
    <a class="category-card category-card--${accent}" href="#/recetas?categoria=${encodeURIComponent(category.id)}">
      <span class="category-card__media">
        <span class="category-card__blob" aria-hidden="true"></span>
        <span class="category-card__icon">${icon(category.icon ?? 'bowl')}</span>
      </span>
      <span class="category-card__body">
        <span class="category-card__name">${escapeHtml(category.name)}</span>
        <span class="category-card__description">${escapeHtml(category.description)}</span>
        <span class="category-card__meta">
          <span class="category-card__count">${escapeHtml(pluralize(count, 'receta'))}</span>
          <span class="category-card__arrow" aria-hidden="true">${icon('arrow-right')}</span>
        </span>
      </span>
    </a>
  `;
}
