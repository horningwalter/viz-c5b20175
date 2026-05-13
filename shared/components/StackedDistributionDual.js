/*
 * Dois stacked bars empilhados verticalmente, cada um com seu titulo e paleta.
 *
 * Caso de uso: tempo de casa dos desligados, separando o periodo de Onboarding
 * (0-3 meses) do periodo Pos-onboarding (4 meses em diante).
 *
 * Cada stack tem:
 *   - cabecalho com label do grupo + total absoluto + % do total geral
 *   - barra horizontal segmentada por faixa
 *   - legenda em grid abaixo
 *
 * Os dois stacks compartilham a escala (100% por grupo), mas o total absoluto
 * permite ver qual grupo tem mais saídas.
 *
 * Props:
 *   title, subtitle: texto do panel
 *   groups: [{ label, sublabel?, rows, palette }]
 *     - label: titulo do stack (ex: 'Onboarding · 0-3 meses')
 *     - rows: [{categoria, qtd, pct?}]
 *     - palette: array de cores para os segmentos (uma por faixa)
 *   categoryKey, valueKey, pctKey: chaves dos campos em cada row
 *   infoId
 */

import { fmtPct, fmtInt } from '../theme.js';
import { attachInfoButton } from './InfoButton.js';

// Paletas pre-definidas comum a esse componente. Ambas em tons GUIMA,
// progressao do mais claro ao mais escuro (representa ordem cronologica).
export const PALETTE_GUIMA_3 = ['#A3D68A', '#5CB637', '#2E6E1C'];                       // 3 tons GUIMA
export const PALETTE_GUIMA_5 = ['#B8CFA0', '#A3D68A', '#7AAB52', '#5CB637', '#2E6E1C']; // 5 tons GUIMA
// Aliases retrocompativeis (deprecated, manter por enquanto):
export const PALETTE_HOT_3  = PALETTE_GUIMA_3;
export const PALETTE_COOL_5 = PALETTE_GUIMA_5;

export function StackedDistributionDual({
  title, subtitle,
  groups,  // [{label, sublabel?, rows, palette}]
  categoryKey, valueKey, pctKey,
  infoId,
}) {
  const root = document.createElement('div');
  root.className = 'gz-panel';

  const header = document.createElement('div');
  header.className = 'gz-panel-header';
  header.innerHTML = `
    <div>
      <div class="gz-panel-title">${title || ''}</div>
      ${subtitle ? `<div class="gz-panel-subtitle">${subtitle}</div>` : ''}
    </div>
  `;
  root.appendChild(header);

  // total geral para mostrar % de cada grupo no contexto
  const totalGeral = (groups || []).reduce((acc, g) => {
    return acc + (g.rows || []).reduce((s, r) => s + (r[valueKey] || 0), 0);
  }, 0);

  if (!groups || groups.length === 0) {
    const empty = document.createElement('div');
    empty.style.cssText = 'text-align:center;padding:30px 0;color:var(--ink-3);font-size:13px';
    empty.textContent = 'Sem dados no periodo';
    root.appendChild(empty);
    return root;
  }

  const container = document.createElement('div');
  container.className = 'gz-stacks-dual';

  groups.forEach((group, gi) => {
    const filtered = (group.rows || []).filter((r) => r[categoryKey] != null && r[valueKey] != null);
    const totalGrupo = filtered.reduce((acc, r) => acc + (r[valueKey] || 0), 0);
    const pctGrupoNoTotal = totalGeral > 0 ? (totalGrupo / totalGeral) * 100 : 0;
    const palette = group.palette || PALETTE_COOL_5;

    const block = document.createElement('div');
    block.className = 'gz-stack-block';

    // Cabecalho do bloco: label + total + % no total geral
    const head = document.createElement('div');
    head.className = 'gz-stack-head';
    head.innerHTML = `
      <div class="gz-stack-head-left">
        <div class="gz-stack-label">${group.label}</div>
        ${group.sublabel ? `<div class="gz-stack-sublabel">${group.sublabel}</div>` : ''}
      </div>
      <div class="gz-stack-head-right">
        <span class="gz-stack-total">${fmtInt(totalGrupo)}</span>
        <span class="gz-stack-total-pct">${fmtPct(pctGrupoNoTotal, 0)} do total</span>
      </div>
    `;
    block.appendChild(head);

    // Barra empilhada (100% dentro do grupo)
    const bar = document.createElement('div');
    bar.className = 'gz-stack-bar';
    filtered.forEach((row, i) => {
      const value = row[valueKey];
      const pctNoGrupo = pctKey && row[pctKey] != null ? row[pctKey] : (totalGrupo > 0 ? (value / totalGrupo) * 100 : 0);
      const seg = document.createElement('div');
      seg.className = 'gz-stack-seg';
      seg.style.background = palette[i % palette.length];
      seg.style.transitionDelay = `${gi * 200 + i * 80}ms`;
      seg.textContent = pctNoGrupo >= 8 ? fmtPct(pctNoGrupo, 0) : '';
      seg.title = `${row[categoryKey]}: ${fmtInt(value)} (${fmtPct(pctNoGrupo, 1)})`;
      seg.dataset.pct = pctNoGrupo;
      bar.appendChild(seg);
    });
    block.appendChild(bar);

    // Legenda
    const legend = document.createElement('div');
    legend.className = 'gz-stack-legend';
    filtered.forEach((row, i) => {
      const value = row[valueKey];
      const pctNoGrupo = pctKey && row[pctKey] != null ? row[pctKey] : (totalGrupo > 0 ? (value / totalGrupo) * 100 : 0);
      const item = document.createElement('div');
      item.className = 'gz-stack-leg-item';
      item.innerHTML = `
        <span class="gz-stack-leg-swatch" style="background:${palette[i % palette.length]}"></span>
        <span class="gz-stack-leg-name">${row[categoryKey]}</span>
        <span class="gz-stack-leg-val">${fmtInt(value)} <span class="gz-stack-leg-pct">(${fmtPct(pctNoGrupo, 0)})</span></span>
      `;
      legend.appendChild(item);
    });
    block.appendChild(legend);

    container.appendChild(block);

    // Animacao do width das segmentos
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const segs = block.querySelectorAll('.gz-stack-seg');
        segs.forEach((s) => { s.style.width = `${s.dataset.pct}%`; });
      });
    });
  });

  root.appendChild(container);
  attachInfoButton(root, infoId);
  return root;
}
