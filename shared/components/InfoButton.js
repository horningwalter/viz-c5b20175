/*
 * InfoButton: botao "i" com popover de explicacao do chart.
 *
 * Uso:
 *   const btn = InfoButton({ infoId: 'turnover.chart.evolucao_mensal' });
 *   panelHeader.appendChild(btn);
 *
 * O botao busca o conteudo em shared/chart_info.js. Se nao encontrar, retorna null
 * (o caller deve guardar contra null).
 *
 * Acessibilidade basica: aria-label, foco visivel, fecha com Esc ou click fora.
 */

import { getChartInfo } from '../chart_info.js';

let openPopover = null;  // singleton: so um popover aberto por vez

/**
 * Helper para anexar o botao info no header de um gz-panel.
 * Cria um container .gz-panel-tools (ou reaproveita existente) e adiciona o botao.
 * Faz nada se infoId for ausente ou sem entrada em chart_info.
 */
export function attachInfoButton(panelEl, infoId) {
  if (!infoId) return;
  const btn = InfoButton({ infoId });
  if (!btn) return;
  const header = panelEl.querySelector('.gz-panel-header');
  if (!header) return;
  let tools = header.querySelector('.gz-panel-tools');
  if (!tools) {
    tools = document.createElement('div');
    tools.className = 'gz-panel-tools';
    header.appendChild(tools);
  }
  tools.appendChild(btn);
}

export function InfoButton({ infoId }) {
  const info = getChartInfo(infoId);
  if (!info) return null;

  const btn = document.createElement('button');
  btn.className = 'gz-info-btn';
  btn.type = 'button';
  btn.setAttribute('aria-label', `Como ler: ${info.titulo}`);
  btn.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="16" x2="12" y2="12"/>
      <line x1="12" y1="8" x2="12.01" y2="8"/>
    </svg>
  `;

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (openPopover && openPopover.parentNode) {
      openPopover.parentNode.removeChild(openPopover);
      const wasFromThisBtn = openPopover.dataset.btnId === btn.dataset.btnId;
      openPopover = null;
      if (wasFromThisBtn) return;
    }
    showPopover(btn, info);
  });

  // id estavel pra detectar reabertura do mesmo botao
  btn.dataset.btnId = `info-${Math.random().toString(36).slice(2, 9)}`;

  return btn;
}

function showPopover(anchorBtn, info) {
  const pop = document.createElement('div');
  pop.className = 'gz-info-popover';
  pop.dataset.btnId = anchorBtn.dataset.btnId;

  // monta html da bolha (sobre + como ler + quando agir)
  const comoLerItems = (info.como_ler || []).map((l) => {
    // suporte a indentacao simples (linhas que comecam com 2 espacos viram sub-bullet)
    if (/^\s{2,}/.test(l)) {
      return `<li class="sub">${l.trim()}</li>`;
    }
    return `<li>${l}</li>`;
  }).join('');

  pop.innerHTML = `
    <div class="gz-info-pop-arrow"></div>
    <div class="gz-info-pop-header">
      <span class="gz-info-pop-icon">i</span>
      <span class="gz-info-pop-title">${info.titulo}</span>
      <button class="gz-info-pop-close" type="button" aria-label="Fechar">×</button>
    </div>
    <div class="gz-info-pop-body">
      ${info.sobre ? `<div class="gz-info-pop-section">
        <div class="gz-info-pop-section-label">O que é</div>
        <p>${info.sobre}</p>
      </div>` : ''}
      ${comoLerItems ? `<div class="gz-info-pop-section">
        <div class="gz-info-pop-section-label">Como ler</div>
        <ul>${comoLerItems}</ul>
      </div>` : ''}
    </div>
  `;

  document.body.appendChild(pop);

  // Posiciona ancorado ao botao (canto inferior-direito do botao)
  positionPopover(pop, anchorBtn);

  // Botao de fechar
  pop.querySelector('.gz-info-pop-close').addEventListener('click', (e) => {
    e.stopPropagation();
    closePopover();
  });

  // Click fora fecha
  setTimeout(() => {
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onReposition);
    window.addEventListener('scroll', onReposition, true);
  }, 0);

  openPopover = pop;

  function onDocClick(e) {
    if (!pop.contains(e.target) && e.target !== anchorBtn) {
      closePopover();
    }
  }
  function onKey(e) { if (e.key === 'Escape') closePopover(); }
  function onReposition() { positionPopover(pop, anchorBtn); }

  function closePopover() {
    if (pop.parentNode) pop.parentNode.removeChild(pop);
    document.removeEventListener('click', onDocClick);
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', onReposition);
    window.removeEventListener('scroll', onReposition, true);
    openPopover = null;
  }
}

function positionPopover(pop, anchorBtn) {
  const rect = anchorBtn.getBoundingClientRect();
  const popW = pop.offsetWidth || 340;
  const popH = pop.offsetHeight || 200;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const margin = 12;

  // tenta abrir abaixo e a esquerda do botao (alinhado a direita do botao)
  let left = rect.right - popW;
  let top = rect.bottom + 8;
  let arrowSide = 'top';
  let arrowOffset = popW - (rect.width / 2) - 12;  // seta apontando pro botao

  // ajustes se sair da viewport
  if (left < margin) {
    left = margin;
    arrowOffset = rect.left + rect.width / 2 - margin - 6;
  }
  if (top + popH + margin > vh) {
    // abre acima
    top = rect.top - popH - 8;
    arrowSide = 'bottom';
  }
  if (left + popW > vw - margin) {
    left = vw - popW - margin;
  }

  pop.style.left = `${left}px`;
  pop.style.top = `${top}px`;
  pop.dataset.side = arrowSide;
  const arrow = pop.querySelector('.gz-info-pop-arrow');
  if (arrow) {
    arrow.style.left = `${arrowOffset}px`;
  }
}
