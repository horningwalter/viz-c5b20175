/*
 * Linha temporal polished. Envolve o chart num painel com:
 *   - header (titulo + subtitle + tools opcionais: 24m/12m/YTD)
 *   - legenda com swatch (taxa observada + zona critica + meta opcional)
 *   - banda critica (>= criticalAt) em vermelho transparente
 *   - linha animada com sombra e ponto pulsante no fim
 *   - footer com timeline-stats (media, min, max, volatilidade)
 *
 * Props:
 *   rows: array de linhas
 *   xKey, yKey: chaves dos eixos
 *   metaKey: chave opcional de meta
 *   title, subtitle: textos
 *   yFmt: 'pct' (default) | 'int' | 'dec'
 *   polarity: 'higherIsBetter' | 'higherIsBad'
 *   criticalAt: limite onde comeca a banda critica (so em higherIsBad)
 *   tools: array opcional de botoes [{label, active}]
 *   showStats: bool (default true). Exibe rodape com media/min/max/volatilidade
 *   showFooter: alias de showStats
 *   yMin, yMax: range do eixo Y; se omitido, calculado a partir dos dados
 */

import * as echarts from 'echarts/core';
import { LineChart } from 'echarts/charts';
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { COLORS, echartsTheme, fmtAnoMes, fmtPct, polarityColors } from '../theme.js';
import { attachInfoButton } from './InfoButton.js';

echarts.use([LineChart, GridComponent, TooltipComponent, LegendComponent, TitleComponent, CanvasRenderer]);
echarts.registerTheme('guima', echartsTheme);

const POLARITY_RGBA = {
  higherIsBetter: {
    strong: 'rgba(92,182,55,.45)',
    fade: 'rgba(92,182,55,0)',
    shadow: 'rgba(92,182,55,.4)',
  },
  higherIsBad: {
    strong: 'rgba(210,58,58,.35)',
    fade: 'rgba(210,58,58,0)',
    shadow: 'rgba(210,58,58,.35)',
  },
};

export function TimelineAnimated({
  rows, xKey, yKey, metaKey,
  title, subtitle,
  yFmt = 'pct',
  polarity = 'higherIsBetter',
  criticalAt,
  tools,
  showStats = true,
  showFooter,
  yMin, yMax,
  height = 320,
  infoId,
}) {
  const root = document.createElement('div');
  root.className = 'gz-panel';

  // Header
  const header = document.createElement('div');
  header.className = 'gz-panel-header';
  header.innerHTML = `
    <div>
      <div class="gz-panel-title">${title || ''}</div>
      ${subtitle ? `<div class="gz-panel-subtitle">${subtitle}</div>` : ''}
    </div>
    ${(tools && tools.length) ? `
      <div class="gz-panel-tools">
        ${tools.map((t) => `<button class="gz-panel-tool-btn ${t.active ? 'active' : ''}">${t.label}</button>`).join('')}
      </div>` : ''}
  `;
  root.appendChild(header);

  // Legenda
  const legend = document.createElement('div');
  legend.className = 'gz-timeline-legend';
  const swatchCls = polarity === 'higherIsBad' ? 'negative' : '';
  legend.innerHTML = `
    <span class="gz-legend-item"><span class="gz-legend-swatch ${swatchCls}"></span>${title ? 'Taxa observada' : 'Série'}</span>
    ${criticalAt != null ? `<span class="gz-legend-item"><span class="gz-legend-swatch band"></span>Zona crítica (≥${fmtCritical(criticalAt, yFmt)})</span>` : ''}
    ${metaKey ? `<span class="gz-legend-item"><span class="gz-legend-swatch dashed"></span>Meta</span>` : ''}
  `;
  root.appendChild(legend);

  const chartEl = document.createElement('div');
  chartEl.style.width = '100%';
  chartEl.style.height = `${height}px`;
  root.appendChild(chartEl);

  const pol = polarityColors(polarity);
  const rgba = POLARITY_RGBA[polarity] || POLARITY_RGBA.higherIsBetter;

  setTimeout(() => {
    const chart = echarts.init(chartEl, 'guima', { renderer: 'canvas' });
    const xLabels = rows.map((r) => fmtAnoMes(r[xKey]));
    const yValues = rows.map((r) => r[yKey]);
    const fmt = (v) => yFmt === 'pct' ? fmtPct(v) : v.toLocaleString('pt-BR');

    const dataMin = Math.min(...yValues);
    const dataMax = Math.max(...yValues);
    const resolvedMin = yMin != null ? yMin : Math.max(0, Math.floor(dataMin - (dataMax - dataMin) * 0.3));
    const resolvedMax = yMax != null ? yMax : Math.ceil(dataMax + (dataMax - dataMin) * 0.2);

    const series = [];

    // Banda critica (se higherIsBad e criticalAt definido)
    if (polarity === 'higherIsBad' && criticalAt != null) {
      series.push({
        name: '__band',
        type: 'line',
        data: rows.map(() => resolvedMax),
        lineStyle: { opacity: 0 },
        symbol: 'none',
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(210,58,58,.12)' },
            { offset: 0.4, color: 'rgba(210,58,58,.04)' },
            { offset: 1, color: 'rgba(210,58,58,0)' },
          ]),
          origin: criticalAt,
        },
        stack: null,
        silent: true,
        tooltip: { show: false },
        z: 1,
      });
    }

    series.push({
      name: title || 'Serie',
      type: 'line',
      data: yValues,
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: {
        color: pol.main,
        width: 2.8,
        shadowColor: rgba.shadow,
        shadowBlur: 10,
        shadowOffsetY: 4,
      },
      itemStyle: { color: pol.main, borderColor: COLORS.card, borderWidth: 2.5 },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: rgba.strong },
          { offset: 1, color: rgba.fade },
        ]),
      },
      animationDuration: 1500,
      animationEasing: 'cubicOut',
      z: 3,
    });

    if (metaKey && rows.some((r) => r[metaKey] != null)) {
      series.push({
        name: 'Meta',
        type: 'line',
        data: rows.map((r) => r[metaKey]),
        symbol: 'none',
        lineStyle: { color: COLORS.gold, type: 'dashed', width: 1.5 },
        itemStyle: { color: COLORS.gold },
        z: 2,
      });
    }

    chart.setOption({
      grid: { left: 36, right: 24, top: 16, bottom: 32, containLabel: true },
      tooltip: {
        trigger: 'axis',
        backgroundColor: COLORS.card,
        borderColor: COLORS.line,
        borderWidth: 1,
        textStyle: { color: COLORS.ink, fontSize: 13, fontFamily: "'Inter',sans-serif" },
        extraCssText: 'box-shadow:0 20px 50px rgba(14,26,38,.12);border-radius:12px;padding:12px 14px',
        axisPointer: { type: 'line', lineStyle: { color: pol.mainSoft, width: 1, type: 'dashed' } },
        formatter: (params) => {
          const ps = params.filter((p) => p.seriesName !== '__band');
          const lines = ps.map((p) => {
            const sw = `<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${p.color};margin-right:6px"></span>`;
            return `<div style="display:flex;justify-content:space-between;gap:14px;font-size:12.5px;color:${COLORS.ink2}"><span>${sw}${p.seriesName}</span><strong style="color:${COLORS.ink};font-family:'JetBrains Mono'">${fmt(p.value)}</strong></div>`;
          });
          return `<div style="font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:${COLORS.ink3};margin-bottom:6px">${ps[0].name}</div>${lines.join('')}`;
        },
      },
      xAxis: {
        type: 'category',
        data: xLabels,
        boundaryGap: false,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: COLORS.ink3, fontSize: 10.5, fontFamily: "'Inter',sans-serif", fontWeight: 500 },
      },
      yAxis: {
        type: 'value',
        min: resolvedMin,
        max: resolvedMax,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: COLORS.ink3,
          fontSize: 10.5,
          fontFamily: "'JetBrains Mono'",
          formatter: yFmt === 'pct' ? (v) => v + '%' : (v) => v,
        },
        splitLine: { lineStyle: { color: COLORS.line2, type: 'dashed' } },
      },
      series,
    });

    new ResizeObserver(() => chart.resize()).observe(chartEl);
  }, 0);

  // Stats footer
  const wantStats = showFooter !== undefined ? showFooter : showStats;
  if (wantStats && rows.length > 1) {
    const yValues = rows.map((r) => r[yKey]).filter((v) => v != null);
    const sum = yValues.reduce((a, b) => a + b, 0);
    const avg = sum / yValues.length;
    const min = Math.min(...yValues);
    const max = Math.max(...yValues);
    const idxMin = yValues.indexOf(min);
    const idxMax = yValues.indexOf(max);
    const std = Math.sqrt(yValues.reduce((s, v) => s + (v - avg) ** 2, 0) / yValues.length);

    const minMes = rows[idxMin]?.[xKey];
    const maxMes = rows[idxMax]?.[xKey];

    const fmtFooter = (v) => yFmt === 'pct' ? `${v.toFixed(1).replace('.', ',')}` : v.toLocaleString('pt-BR');
    const unitFooter = yFmt === 'pct' ? '%' : '';

    // O numero principal ja inclui a unidade (% ou nada), colada sem gap.
    // O <span class="gz-ts-when"> entra apenas para mostrar o mes do min/max.
    const unitInline = unitFooter; // colado no numero principal
    const renderCell = (label, value, mes, tone) => `
      <div class="gz-ts-cell ${tone || ''}">
        <div class="gz-ts-label">${label}</div>
        <div class="gz-ts-value">${value}${unitInline}${mes ? `<span class="gz-ts-when">· ${fmtAnoMes(mes)}</span>` : ''}</div>
      </div>
    `;

    const stats = document.createElement('div');
    stats.className = 'gz-timeline-stats';
    stats.innerHTML = `
      ${renderCell('Média', fmtFooter(avg), null, '')}
      ${renderCell('Mínimo', fmtFooter(min), minMes, polarity === 'higherIsBad' ? 'ok' : 'bad')}
      ${renderCell('Máximo', fmtFooter(max), maxMes, polarity === 'higherIsBad' ? 'bad' : 'ok')}
      <div class="gz-ts-cell">
        <div class="gz-ts-label">Volatilidade</div>
        <div class="gz-ts-value">±${fmtFooter(std)}${unitInline === '%' ? ' p.p.' : ''}</div>
      </div>
    `;
    root.appendChild(stats);
  }

  attachInfoButton(root, infoId);
  return root;
}

function fmtCritical(v, fmt) {
  if (fmt === 'pct') return v.toFixed(1).replace('.', ',') + '%';
  return v.toLocaleString('pt-BR');
}
