/*
 * Barras horizontais de importancia das features do modelo.
 * Top N (default 15) ordenado decrescente.
 *
 * Cada linha tem:
 *   - rank em mono (#1, #2, ...)
 *   - nome da feature
 *   - track + fill colorido pela influencia (Desfavoravel = associado a MENOS risco = ok green;
 *     Favoravel = associado a MAIS risco = bad red) ou pela polarity quando nao
 *     houver dicionario de influencia. A semantica segue a leitura de negocio: o
 *     que diminui o risco e bom (verde), o que aumenta o risco e ruim (vermelho).
 *   - chip Favoravel/Desfavoravel (opcional)
 *   - peso em mono bold
 *
 * Parametros:
 *   - rows: array de objetos
 *   - featureKey, importanceKey: nomes das chaves no row
 *   - pctKey (opcional): se a tabela ja traz % calculado, usa ele em vez de
 *     normalizar pelo somatorio top-N.
 *   - influencia (opcional): dict { 'TEMPO_EMPRESA_DIAS': 'Favoravel', ... }
 *     Quando presente, colore as barras coerentemente e mostra o chip.
 *   - polarity: 'higherIsBad' usa vermelho como cor base; default usa verde.
 *   - top: numero maximo de linhas (default 15).
 *   - title, subtitle: texto do panel-header.
 */

import { fmtPct } from '../theme.js';
import { featureLabel } from '../feature_labels.js';
import { attachInfoButton } from './InfoButton.js';

const COLORS = {
  bad:    { fill: 'linear-gradient(90deg, #F5B876 0%, #E2761B 60%, #8E2424 100%)', chip: 'bad'  },
  ok:     { fill: 'linear-gradient(90deg, #A3D68A 0%, #5CB637 60%, #2E6E1C 100%)', chip: 'ok'   },
  neutral:{ fill: 'linear-gradient(90deg, #DDE6EE 0%, #9DAAB7 100%)',               chip: null   },
};

export function FeatureImportance({
  rows,
  featureKey,
  importanceKey,
  pctKey,
  influencia,
  interpretacao,
  title,
  subtitle,
  top = 15,
  polarity = 'higherIsBetter',
  infoId,
}) {
  const root = document.createElement('div');
  root.className = 'gz-panel gz-feat-imp';

  const header = document.createElement('div');
  header.className = 'gz-panel-header';
  header.innerHTML = `
    <div>
      <div class="gz-panel-title">${title || ''}</div>
      ${subtitle ? `<div class="gz-panel-subtitle">${subtitle}</div>` : ''}
    </div>
  `;
  root.appendChild(header);
  if (infoId) attachInfoButton(root, infoId);

  const sorted = [...rows]
    .filter((r) => r[featureKey] != null && r[importanceKey] != null)
    .sort((a, b) => b[importanceKey] - a[importanceKey])
    .slice(0, top);

  if (sorted.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'gz-caption';
    empty.style.cssText = 'text-align:center;padding:30px 0';
    empty.textContent = 'Sem features carregadas';
    root.appendChild(empty);
    return root;
  }

  // Normalizacao do peso: se pctKey existir, usa direto;
  // senao, normaliza pelo somatorio do top N (acima sempre fecha 100%).
  const totalTop = sorted.reduce((acc, r) => acc + Number(r[importanceKey]), 0);
  const maxVal = Number(sorted[0][importanceKey]);

  const list = document.createElement('div');
  list.className = 'gz-feat-list';

  const hasInfluencia = influencia && Object.keys(influencia).length > 0;

  sorted.forEach((row, i) => {
    const featureName = row[featureKey];
    const value = Number(row[importanceKey]);
    const pct = pctKey && row[pctKey] != null ? Number(row[pctKey]) : (value / totalTop) * 100;
    const widthPct = (value / maxVal) * 100;

    // Cor da barra:
    // 1. Se houver influencia mapeada, usa ela (Favoravel=bad/vermelho, Desfavoravel=ok/verde).
    //    Leitura de negocio: Favoravel = aumenta o risco (ruim para a empresa);
    //                        Desfavoravel = diminui o risco (bom para a empresa).
    // 2. Senao, usa polarity como fallback (higherIsBad=bad, higherIsBetter=ok).
    let infl = null;
    let palette = COLORS.neutral;
    if (hasInfluencia && influencia[featureName]) {
      infl = influencia[featureName];
      palette = infl === 'Favorável' || infl === 'Favoravel' ? COLORS.bad : COLORS.ok;
    } else {
      palette = polarity === 'higherIsBad' ? COLORS.bad : COLORS.ok;
    }

    const label = featureLabel(featureName);
    const interp = interpretacao && interpretacao[featureName];
    const item = document.createElement('div');
    item.className = 'gz-feat-row';
    item.innerHTML = `
      <div class="gz-feat-rank">#${i + 1}</div>
      <div class="gz-feat-main">
        <div class="gz-feat-head">
          <span class="gz-feat-name" title="${featureName}">${label}</span>
          <div class="gz-feat-head-tags">
            ${infl ? `<span class="gz-pill ${palette.chip}">${infl}</span>` : ''}
            ${interp ? `<button type="button" class="gz-feat-info" aria-label="Ver interpretação"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg></button>` : ''}
          </div>
        </div>
        <div class="gz-feat-track">
          <div class="gz-feat-fill" data-width="${widthPct}" style="background:${palette.fill};transition-delay:${i * 60}ms"></div>
        </div>
      </div>
      <div class="gz-feat-val">${fmtPct(pct, 1)}</div>
    `;
    if (interp) {
      const btn = item.querySelector('.gz-feat-info');
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        showInterpretacaoPopover(btn, { label, feature: featureName, interp, influencia: infl, pct });
      });
    }
    list.appendChild(item);
  });

  root.appendChild(list);

  // Nota sobre correlacao x causa (lembrete de boa pratica de uso)
  const nota = document.createElement('div');
  nota.className = 'gz-feat-nota';
  nota.textContent = 'O modelo descreve correlação, não causa. Use como apoio à priorização, não como decisão automática.';
  root.appendChild(nota);

  // Anima as barras na próxima frame (depois do paint inicial com width:0)
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      list.querySelectorAll('.gz-feat-fill').forEach((el) => {
        el.style.width = `${el.dataset.width}%`;
      });
    });
  });

  return root;
}

// Popover unico reaproveitado entre cliques (singleton em escopo de modulo)
let popoverEl = null;
let popoverCleanup = null;

function showInterpretacaoPopover(anchorEl, { label, feature, interp, influencia, pct }) {
  // Se ja existe um popover, fecha (toggle behavior)
  if (popoverEl) {
    const sameAnchor = popoverEl._anchor === anchorEl;
    closeInterpretacaoPopover();
    if (sameAnchor) return;
  }

  const pop = document.createElement('div');
  pop.className = 'gz-info-popover gz-feat-popover';
  pop._anchor = anchorEl;
  pop.innerHTML = `
    <div class="gz-info-pop-arrow"></div>
    <div class="gz-info-pop-header">
      <div class="gz-info-pop-icon">i</div>
      <div class="gz-info-pop-title">${label}</div>
      <button type="button" class="gz-info-pop-close" aria-label="Fechar">×</button>
    </div>
    <div class="gz-info-pop-body">
      <div class="gz-info-pop-section">
        <div class="gz-info-pop-section-label">Como ler</div>
        <p>${interp}</p>
      </div>
      <div class="gz-info-pop-section">
        <div class="gz-info-pop-section-label">Peso no modelo</div>
        <p><strong>${fmtPct(pct, 1)}</strong>${influencia ? ` · ${influencia}` : ''}</p>
      </div>
      <div class="gz-info-pop-section">
        <div class="gz-info-pop-section-label">Campo de origem</div>
        <p class="gz-feat-popover-mono">${feature}</p>
      </div>
    </div>
  `;
  document.body.appendChild(pop);
  positionPopover(pop, anchorEl);
  popoverEl = pop;

  // Handlers de fechamento: clique fora, ESC, scroll
  const onDocClick = (e) => { if (!pop.contains(e.target) && e.target !== anchorEl) closeInterpretacaoPopover(); };
  const onKey = (e) => { if (e.key === 'Escape') closeInterpretacaoPopover(); };
  const onScroll = () => closeInterpretacaoPopover();
  pop.querySelector('.gz-info-pop-close').addEventListener('click', closeInterpretacaoPopover);
  // setTimeout para nao capturar o click que abriu
  setTimeout(() => {
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, true);
  }, 0);
  popoverCleanup = () => {
    document.removeEventListener('click', onDocClick);
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('scroll', onScroll, true);
  };
}

function closeInterpretacaoPopover() {
  if (popoverCleanup) popoverCleanup();
  if (popoverEl && popoverEl.parentNode) popoverEl.parentNode.removeChild(popoverEl);
  popoverEl = null;
  popoverCleanup = null;
}

function positionPopover(pop, anchor) {
  const rect = anchor.getBoundingClientRect();
  const popW = 340;
  pop.style.width = `${popW}px`;
  // Tenta abrir abaixo do botao centrado horizontalmente
  let top = rect.bottom + 10;
  let left = rect.left + rect.width / 2 - popW / 2;
  const margin = 12;
  if (left < margin) left = margin;
  if (left + popW > window.innerWidth - margin) left = window.innerWidth - popW - margin;
  // Se nao cabe embaixo, abre acima
  const popH = pop.offsetHeight || 200;
  let side = 'top'; // arrow apontando pra cima (popover abaixo)
  if (top + popH > window.innerHeight - margin) {
    top = rect.top - popH - 10;
    side = 'bottom';
  }
  pop.style.top = `${top}px`;
  pop.style.left = `${left}px`;
  pop.dataset.side = side;

  // Posiciona a seta abaixo do botao
  const arrow = pop.querySelector('.gz-info-pop-arrow');
  if (arrow) {
    const arrowLeft = (rect.left + rect.width / 2) - left - 6;
    arrow.style.left = `${Math.max(12, Math.min(popW - 24, arrowLeft))}px`;
  }
}
