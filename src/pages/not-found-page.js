import { icon } from '../js/icons.js';

export function NotFoundPage({ missingRecipe = false } = {}) {
  return `
    <section class="not-found" aria-labelledby="not-found-title">
      <div class="container not-found__inner">
        <span class="not-found__art" aria-hidden="true">${icon('bowl')}</span>
        <p class="eyebrow">${icon('sparkle')} Error 404</p>
        <h1 class="not-found__title" id="not-found-title">
          ${
            missingRecipe
              ? 'Esta receta se ha escapado de la cocina'
              : 'Esta página no está en el recetario'
          }
        </h1>
        <p class="not-found__text">
          ${
            missingRecipe
              ? 'Puede que el enlace esté mal escrito o que la receta todavía no exista. Vuelve al recetario para seguir explorando.'
              : 'El enlace puede haber cambiado o la página ya no existe. Vuelve al inicio y sigue cocinando.'
          }
        </p>
        <div class="not-found__actions">
          <a class="btn btn--primary" href="#/">${icon('arrow-left')} Volver al inicio</a>
          <a class="btn btn--ghost" href="#/recetas">Ver recetas</a>
        </div>
      </div>
    </section>
  `;
}
