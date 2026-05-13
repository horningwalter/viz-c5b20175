/*
 * KPI Hero card polished. Suporta 2 variantes via prop `variant`:
 *   'hero' (default): mega valor + delta + meta + sparkline grande (64px)
 *   'sm':             valor + delta inline + sparkline medio (50px) + sub-stats (3 colunas)
 *
 * polarity:
 *   'higherIsBetter' (default): alta = boa, stripe verde, sparkline verde.
 *   'higherIsBad':              alta = ruim, stripe vermelho/laranja, sparkline vermelho.
 *
 * stripe pode ser sobrescrito explicitamente via prop `stripe`
 * ('guima' | 'warn' | 'bad' | 'ok' | 'gold' | 'negative').
 *
 * icon: nome de um dos icones predefinidos. Se omitido, nao renderiza.
 *
 * stats: array opcional [{label, value, tone?: 'ok'|'bad'}] (max 3) que aparece como rodape.
 *
 * meta: objeto opcional { value: 5.0, label: 'Meta:', deltaLabel: 'Acima em 2,8 p.p.' }
 *       que vira a linha "Meta: 5,0% · Acima em 2,8 p.p." ao lado do delta.
 *
 * unit: 'pct' (default) | 'int' | 'dias' | string custom.
 */

import * as d3 from 'd3';
import { COLORS, fmtPct, fmtInt, polarityColors } from '../theme.js';
import { InfoButton } from './InfoButton.js';

// Mapa stripe class -> cor base da sparkline (mantem coerencia visual)
const STRIPE_TO_COLOR = {
  guima:    '#5CB637',
  warn:     '#E2761B',
  bad:      '#D23A3A',
  ok:       '#1E8A4A',
  gold:     '#D4A017',
  negative: '#D23A3A',
};

const ICONS = {
  trendUp: '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
  trendDown: '<path d="M3 7l6 6 4-4 8 8"/><path d="M14 17h7v-7"/>',
  rolling: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  pulse: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
  building: '<path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/>',
};

export function KpiHero({
  label,
  value,
  format = 'pct',
  unit,
  delta,
  sparkData,
  polarity = 'higherIsBetter',
  variant = 'sm',
  stripe,
  icon,
  iconTone,
  stats,
  meta,
  showSparkLabel = false,
  infoId,
}) {
  const root = document.createElement('div');
  root.className = `gz-kpi-card ${variant === 'hero' ? 'hero' : ''}`;

  const pol = polarityColors(polarity);

  // Decide cor do stripe
  let stripeClass = stripe;
  if (!stripeClass) {
    if (polarity === 'higherIsBad') stripeClass = 'negative';
    else stripeClass = 'guima';
  }

  const stripeEl = document.createElement('div');
  stripeEl.className = `gz-kpi-stripe ${stripeClass}`;
  root.appendChild(stripeEl);

  // Label + icon (+ info opcional)
  const labelEl = document.createElement('div');
  labelEl.className = 'gz-kpi-label';
  const labelInner = document.createElement('span');
  labelInner.className = 'gz-kpi-label-text';
  if (icon && ICONS[icon]) {
    const toneCls = iconTone || (stripeClass === 'guima' ? '' : stripeClass);
    labelInner.innerHTML = `
      <span class="gz-kpi-icon ${toneCls}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ICONS[icon]}</svg>
      </span>
      <span>${label}</span>
    `;
  } else {
    labelInner.textContent = label;
  }
  labelEl.appendChild(labelInner);
  if (infoId) {
    const infoBtn = InfoButton({ infoId });
    if (infoBtn) labelEl.appendChild(infoBtn);
  }
  root.appendChild(labelEl);

  // Valor formatado
  const valueStr = formatValue(value, format);
  const unitStr = unit !== undefined ? unit : defaultUnit(format);

  const valueEl = document.createElement('div');
  valueEl.className = 'gz-kpi-value';
  valueEl.innerHTML = `${valueStr}${unitStr ? `<span class="gz-unit">${unitStr}</span>` : ''}`;
  root.appendChild(valueEl);

  // Linha info: delta + meta
  if (delta != null || meta) {
    const info = document.createElement('div');
    info.className = 'gz-kpi-row-info';

    if (delta != null && !isNaN(delta)) {
      const isGood = pol.deltaGoodWhenNegative ? (delta < 0) : (delta > 0);
      const cls = isGood ? 'ok' : 'bad';
      const arrow = delta < 0 ? '▼' : '▲';
      const absD = Math.abs(delta).toFixed(1).replace('.', ',');
      const suffix = format === 'pct' ? 'p.p.' : (unitStr || '');
      info.innerHTML += `<span class="gz-kpi-delta ${cls}">${arrow} ${delta < 0 ? '-' : '+'}${absD} ${suffix}</span>`;
    }

    if (meta) {
      const mLabel = meta.label || 'Meta:';
      const mValue = formatValue(meta.value, format) + (unitStr || '');
      const deltaLabel = meta.deltaLabel ? `&nbsp;·&nbsp;${meta.deltaLabel}` : '';
      info.innerHTML += `<span class="gz-kpi-vs-meta">${mLabel} <strong>${mValue}</strong>${deltaLabel}</span>`;
    }

    root.appendChild(info);
  }

  // Sparkline
  if (sparkData && sparkData.length > 1) {
    const spark = document.createElement('div');
    spark.className = 'gz-kpi-spark';
    root.appendChild(spark);
    // Cor da spark: se stripe foi explicitado pelo dashboard, usa a cor coerente
    // com o stripe (gold -> dourado, ok -> verde escuro, etc). Senao cai na cor
    // da polaridade (guima ou vermelho).
    const sparkColor = (stripe && STRIPE_TO_COLOR[stripe]) || pol.main;
    drawSparkline(spark, sparkData, sparkColor, {
      height: variant === 'hero' ? 64 : 50,
      label: showSparkLabel ? (v) => formatValue(v, format) + (unitStr || '') : null,
    });
  }

  // Sub-stats
  if (stats && stats.length) {
    const statsEl = document.createElement('div');
    statsEl.className = 'gz-kpi-stats';
    stats.slice(0, 3).forEach((s) => {
      const cell = document.createElement('div');
      cell.className = 'gz-kpi-stat';
      cell.innerHTML = `
        <div class="gz-kpi-stat-label">${s.label}</div>
        <div class="gz-kpi-stat-value ${s.tone || ''}">${s.value}</div>
      `;
      statsEl.appendChild(cell);
    });
    root.appendChild(statsEl);
  }

  return root;
}

// -----------------------------------------------------------------------------
function formatValue(v, format) {
  if (v == null || isNaN(v)) return '-';
  if (format === 'pct') return v.toFixed(1).replace('.', ',');
  if (format === 'int') return Math.round(v).toLocaleString('pt-BR');
  if (format === 'dec') return v.toFixed(1).replace('.', ',');
  return String(v);
}

function defaultUnit(format) {
  if (format === 'pct') return '%';
  return '';
}

function drawSparkline(container, data, color, opts = {}) {
  const W = container.clientWidth || 200;
  const H = opts.height || 40;
  const svg = d3.select(container).append('svg').attr('width', W).attr('height', H);

  const x = d3.scaleLinear().domain([0, data.length - 1]).range([2, W - 2]);
  const y = d3.scaleLinear().domain(d3.extent(data)).range([H - 4, 4]);

  const area = d3.area().x((_, i) => x(i)).y0(H).y1((d) => y(d)).curve(d3.curveMonotoneX);
  const line = d3.line().x((_, i) => x(i)).y((d) => y(d)).curve(d3.curveMonotoneX);

  const gradId = `gz-spark-${Math.random().toString(36).slice(2, 8)}`;
  const grad = svg.append('defs').append('linearGradient').attr('id', gradId).attr('x1', '0').attr('x2', '0').attr('y1', '0').attr('y2', '1');
  grad.append('stop').attr('offset', '0%').attr('stop-color', color).attr('stop-opacity', .45);
  grad.append('stop').attr('offset', '100%').attr('stop-color', color).attr('stop-opacity', 0);

  svg.append('path').datum(data).attr('fill', `url(#${gradId})`).attr('d', area);
  const path = svg.append('path').datum(data).attr('fill', 'none').attr('stroke', color).attr('stroke-width', 2).attr('stroke-linecap', 'round').attr('d', line);
  const len = path.node().getTotalLength();
  path.attr('stroke-dasharray', len).attr('stroke-dashoffset', len).transition().duration(1100).ease(d3.easeCubicOut).attr('stroke-dashoffset', 0);

  // Ponto pulsante no fim
  const lastX = x(data.length - 1);
  const lastY = y(data[data.length - 1]);
  svg.append('circle').attr('cx', lastX).attr('cy', lastY).attr('r', 7).attr('fill', color).attr('opacity', .18);
  svg.append('circle').attr('cx', lastX).attr('cy', lastY).attr('r', 3.5).attr('fill', color).attr('stroke', '#fff').attr('stroke-width', 1.5);

  if (opts.label) {
    const lbl = document.createElement('div');
    lbl.className = 'gz-spark-label';
    lbl.style.left = lastX + 'px';
    lbl.style.top = lastY + 'px';
    lbl.textContent = opts.label(data[data.length - 1]);
    container.appendChild(lbl);
  }
}
