/*
 * Barras empilhadas para distribuicao percentual (ex: faixa de tempo de casa).
 * Renderiza uma barra horizontal segmentada por categoria, com legenda em baixo.
 */

import { COLORS, CATEGORICAL, fmtPct, fmtInt } from '../theme.js';

export function StackedDistribution({ rows, categoryKey, valueKey, pctKey, title, subtitle }) {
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

  const filtered = rows.filter((r) => r[categoryKey] != null && r[valueKey] != null);
  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.style.cssText = 'text-align:center;padding:30px 0;color:var(--ink-3);font-size:13px';
    empty.textContent = 'Sem dados no periodo';
    root.appendChild(empty);
    return root;
  }

  const total = filtered.reduce((acc, r) => acc + (r[valueKey] || 0), 0);

  // Barra empilhada
  const bar = document.createElement('div');
  bar.style.cssText = 'display:flex;width:100%;height:36px;border-radius:8px;overflow:hidden;background:var(--line-2);margin-bottom:14px';

  filtered.forEach((row, i) => {
    const value = row[valueKey];
    const pct = pctKey && row[pctKey] != null ? row[pctKey] : (value / total) * 100;
    const seg = document.createElement('div');
    seg.style.cssText = `
      width:0;
      background:${CATEGORICAL[i % CATEGORICAL.length]};
      transition: width 1.2s var(--ease-out) ${i * 80}ms;
      display:flex;align-items:center;justify-content:center;
      color:white;font-size:11px;font-weight:700;
      overflow:hidden;
    `;
    seg.textContent = pct >= 8 ? fmtPct(pct, 0) : '';
    seg.title = `${row[categoryKey]}: ${fmtInt(value)} (${fmtPct(pct, 1)})`;
    bar.appendChild(seg);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        seg.style.width = `${pct}%`;
      });
    });
  });
  root.appendChild(bar);

  // Legenda
  const legend = document.createElement('div');
  legend.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit, minmax(160px, 1fr));gap:10px';

  filtered.forEach((row, i) => {
    const value = row[valueKey];
    const pct = pctKey && row[pctKey] != null ? row[pctKey] : (value / total) * 100;
    const item = document.createElement('div');
    item.style.cssText = 'display:flex;align-items:center;gap:8px;font-size:12px';
    item.innerHTML = `
      <span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${CATEGORICAL[i % CATEGORICAL.length]}"></span>
      <span style="color:var(--ink-2);font-weight:600">${row[categoryKey]}</span>
      <span style="color:var(--ink-3);margin-left:auto;font-family:var(--font-mono)">${fmtInt(value)} (${fmtPct(pct, 1)})</span>
    `;
    legend.appendChild(item);
  });
  root.appendChild(legend);

  return root;
}
