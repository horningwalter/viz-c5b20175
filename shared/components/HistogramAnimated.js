/*
 * Histograma para distribuicao de propensao (score 0..1).
 *
 * Aceita dois formatos de entrada:
 *   1. Pre-binned: rows com {labelKey, valueKey, levelKey?} -> usa direto.
 *   2. Raw scores: rows com {scoreKey, levelKey?} -> binnado client-side em N bins.
 *
 * Como o painel ML consome direto GOLD.ANALYTICS.PROPENSAO_FINAL_*, o normal
 * e passar scoreKey='PROBABILIDADE_TURNOVER' (ou ABSENTEISMO).
 */

import * as echarts from 'echarts/core';
import { BarChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { COLORS, echartsTheme, fmtInt, fmtPct } from '../theme.js';
import { attachInfoButton } from './InfoButton.js';

echarts.use([BarChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer]);
echarts.registerTheme('guima', echartsTheme);

// Niveis reais usados pelo modelo (RISCO_TURNOVER / RISCO_ABSENTEISMO)
const NIVEL_COLOR = {
  'Muito Baixa': COLORS.guima,
  'Baixa':       COLORS.moss,
  'Alta':        COLORS.warn,
  'Muito Alta':  COLORS.bad,
  // fallback caso venha em masculino
  'Muito Baixo': COLORS.guima,
  'Baixo':       COLORS.moss,
  'Alto':        COLORS.warn,
  'Muito Alto':  COLORS.bad,
};

export function HistogramAnimated({ rows, labelKey, valueKey, levelKey, scoreKey, bins = 20, title, subtitle, height = 420, infoId }) {
  const root = document.createElement('div');
  root.className = 'gz-panel';
  root.style.display = 'flex';
  root.style.flexDirection = 'column';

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

  const chartEl = document.createElement('div');
  chartEl.style.width = '100%';
  chartEl.style.flex = '1';
  chartEl.style.minHeight = `${height}px`;
  root.appendChild(chartEl);

  // Modo 1: pre-binned (legado das views VW_PROPENSAO_*_HISTOGRAMA)
  // Modo 2: raw (consumindo PROBABILIDADE_TURNOVER direto da PROPENSAO_FINAL_*)
  let series;
  if (scoreKey) {
    series = binFromRaw(rows, scoreKey, levelKey, bins);
  } else {
    series = binFromPrebinned(rows, labelKey, valueKey, levelKey);
  }

  setTimeout(() => {
    const chart = echarts.init(chartEl, 'guima', { renderer: 'canvas' });
    chart.setOption({
      grid: { left: 30, right: 16, top: 12, bottom: 72, containLabel: true },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params) => {
          const p = params[0];
          const item = series[p.dataIndex];
          return `<strong>${p.name}</strong><br/>` +
            (item.nivel ? `Nivel: <strong>${item.nivel}</strong><br/>` : '') +
            `Funcionarios: <strong>${fmtInt(p.value)}</strong>`;
        },
      },
      xAxis: {
        type: 'category',
        data: series.map((s) => s.label),
        axisLabel: { color: COLORS.ink3, fontSize: 10, rotate: 35, margin: 12 },
        name: 'Faixa de score',
        nameLocation: 'middle',
        nameGap: 58,
        nameTextStyle: { color: COLORS.ink3, fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: COLORS.ink3, fontSize: 11, formatter: (v) => fmtInt(v) },
        splitLine: { lineStyle: { color: COLORS.line2, type: 'dashed' } },
      },
      series: [{
        type: 'bar',
        data: series.map((s) => ({
          value: s.qtd,
          itemStyle: {
            color: COLORS.guima,
            borderRadius: [4, 4, 0, 0],
          },
        })),
        animationDelay: (idx) => idx * 40,
        animationEasing: 'cubicOut',
        animationDuration: 800,
        barCategoryGap: '15%',
      }],
    });
    new ResizeObserver(() => chart.resize()).observe(chartEl);
  }, 0);

  return root;
}

function binFromRaw(rows, scoreKey, levelKey, bins) {
  const buckets = new Array(bins).fill(0).map((_, i) => ({
    ini: i / bins,
    fim: (i + 1) / bins,
    label: `${fmtPct((i / bins) * 100, 0)} - ${fmtPct(((i + 1) / bins) * 100, 0)}`,
    qtd: 0,
    nivel: null,
    niveis: new Map(),
  }));
  for (const r of rows) {
    const s = r[scoreKey];
    if (s == null || isNaN(s)) continue;
    const idx = Math.min(Math.floor(s * bins), bins - 1);
    buckets[idx].qtd += 1;
    if (levelKey && r[levelKey]) {
      const n = r[levelKey];
      buckets[idx].niveis.set(n, (buckets[idx].niveis.get(n) || 0) + 1);
    }
  }
  // Define o nivel dominante de cada bucket pra colorir
  for (const b of buckets) {
    if (b.niveis.size > 0) {
      let max = 0;
      for (const [n, c] of b.niveis) {
        if (c > max) { max = c; b.nivel = n; }
      }
    }
  }
  return buckets;
}

function binFromPrebinned(rows, labelKey, valueKey, levelKey) {
  const sorted = [...rows]
    .filter((r) => r[labelKey] != null)
    .sort((a, b) => String(a[labelKey]).localeCompare(String(b[labelKey])));
  return sorted.map((r) => ({
    label: r[labelKey],
    qtd: r[valueKey] || 0,
    nivel: levelKey ? r[levelKey] : null,
  }));
}
