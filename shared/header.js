/*
 * Header GUIMA polished:
 *   gradiente forest + logo + eyebrow + titulo + subtitulo +
 *   pill de periodo (com dot pulsante) + filter tags opcionais.
 *
 * Uso:
 *   page.appendChild(renderHeaderBrand({
 *     eyebrow:   'Indicadores de Pessoas · Painel Executivo',
 *     titulo:    'Turnover · Visão Geral',
 *     subtitulo: 'Rotatividade da operação · 24 meses · atualização automática diária',
 *     periodo:   'jun/24 → mai/26',           // opcional, vira pill no canto direito
 *     filtros:   [{ k: 'empresa', v: 'Guima' }, ...],  // opcional, lista de chips
 *   }));
 */

import { LOGO_GUIMA } from './assets.js';

export function renderHeaderBrand({
  eyebrow = 'Indicadores de Pessoas · Painel Executivo',
  titulo = '',
  subtitulo = '',
  periodo,
  filtros = [],
  logoUrl,
} = {}) {
  const url = logoUrl || LOGO_GUIMA;
  const header = document.createElement('div');
  header.className = 'gz-header-brand';

  const inner = document.createElement('div');
  inner.className = 'gz-header-inner';
  header.appendChild(inner);

  // Bloco da esquerda: logo + textos
  const left = document.createElement('div');
  left.className = 'gz-header-left';
  left.innerHTML = `
    <img class="gz-header-logo" src="${url}" alt="GUIMA ConSeCo" />
    <div class="gz-header-text">
      ${eyebrow ? `<div class="gz-header-eyebrow">${eyebrow}</div>` : ''}
      <div class="gz-title">${titulo}</div>
      ${subtitulo ? `<div class="gz-subtitle">${subtitulo}</div>` : ''}
    </div>
  `;
  inner.appendChild(left);

  // Lado direito: pill de periodo + filter tags
  if (periodo || (filtros && filtros.length)) {
    const side = document.createElement('div');
    side.className = 'gz-header-side';

    if (periodo) {
      const pill = document.createElement('div');
      pill.className = 'gz-period-pill';
      pill.innerHTML = `<span class="gz-live-dot"></span><span>${periodo}</span>`;
      side.appendChild(pill);
    }

    if (filtros && filtros.length) {
      const tags = document.createElement('div');
      tags.className = 'gz-filter-tags';
      filtros.forEach((f) => {
        const tag = document.createElement('span');
        tag.className = 'gz-filter-tag';
        tag.innerHTML = `<span class="gz-k">${f.k}</span>${f.v}`;
        tags.appendChild(tag);
      });
      side.appendChild(tags);
    }

    inner.appendChild(side);
  }

  return header;
}
