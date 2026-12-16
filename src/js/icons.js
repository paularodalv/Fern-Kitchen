// Los iconos e ilustraciones viven como archivos SVG independientes.
// Se importan en crudo (?raw) para incrustarlos en el HTML y poder
// controlar su color y tamaño con CSS (currentColor).

const iconFiles = import.meta.glob('../assets/icons/*.svg', {
  eager: true,
  query: '?raw',
  import: 'default',
});

const illustrationFiles = import.meta.glob('../assets/illustrations/*.svg', {
  eager: true,
  query: '?raw',
  import: 'default',
});

function findSvg(files, name) {
  const key = Object.keys(files).find((path) => path.endsWith(`/${name}.svg`));
  return key ? files[key] : null;
}

function decorate(svg, className) {
  const classes = ['icon-svg', className].filter(Boolean).join(' ');
  return svg
    .trim()
    .replace('<svg ', `<svg class="${classes}" aria-hidden="true" focusable="false" `);
}

/**
 * Devuelve el SVG de un icono de `src/assets/icons/`.
 * Si el nombre no existe se usa el icono genérico `bowl`.
 */
export function icon(name, className = '') {
  const svg = findSvg(iconFiles, name) ?? findSvg(iconFiles, 'bowl');
  return svg ? decorate(svg, className) : '';
}

/**
 * Devuelve el SVG de una ilustración decorativa de `src/assets/illustrations/`.
 */
export function doodle(name, className = '') {
  const svg = findSvg(illustrationFiles, name);
  return svg ? decorate(svg, className) : '';
}
