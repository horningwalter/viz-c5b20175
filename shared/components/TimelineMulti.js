/*
 * TimelineMulti: linha temporal com multiplas series (ate ~5).
 *
 * Diferenca do TimelineAnimated: aqui temos 2+ linhas no mesmo eixo, sem banda
 * critica e sem stats footer (mais limpo, foco na comparacao entre series).
 *
 * Caso de uso: composicao percentual de uma categoria ao longo dos meses, onde
 * cada linha e uma faixa (ex: tempo de casa: <=90d, 91-365d, >365d).
 *
 * Props:
 *   rows: array de pontos. Cada row tem um campo X (mes) e N campos Y, um por serie.
 *   xKey: chave do eixo X (ex: 'mes')
 *   series: [{ key, label, color }] - lista das series a plotar
 *   title, subtitle: panel header
 *   yFmt: 'pct' (default) | 'int' | 'dec'
 *   yMin, yMax: range do eixo (default auto)
 *   height: altura do canvas (default 320)
 *   stackedArea: bool. Se true, area acumulada (100% stack)
 *   infoId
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
import { COLORS, echartsTheme, fmtAnoMes, fmtPct } from '../theme.js';
import { attachInfoButton } from './InfoButton.js';

echarts.use([LineChart, GridComponent, TooltipComponent, LegendComponent, TitleComponent, CanvasRenderer]);
echarts.registerTheme('guima', echartsTheme);

export function TimelineMulti({
  rows, xKey, series,
  title, subtitle,
  yFmt = 'pct',
  yMin, yMax,
  height = 320,
  stackedArea = false,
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

  const chartEl = document.createElement('div');
  chartEl.style.width = '100%';
  chartEl.style.height = `${height}px`;
  root.appendChild(chartEl);

  setTimeout(() => {
    const chart = echarts.init(chartEl, 'guima', { renderer: 'canvas' });
    const xLabels = rows.map((r) => fmtAnoMes(r[xKey]));
    const fmt = (v) => v == null ? '-' : (yFmt === 'pct' ? fmtPct(v) : v.toLocaleString('pt-BR'));

    const echartSeries = series.map((s, i) => ({
      name: s.label,
      type: 'line',
      data: rows.map((r) => r[s.key]),
      smooth: true,
      symbol: 'circle',
      symbolSize: 5,
      lineStyle: { color: s.color, width: 2.5 },
      itemStyle: { color: s.color, borderColor: COLORS.card, borderWidth: 2 },
      areaStyle: stackedArea ? {
        color: hexToRgba(s.color, 0.6),
      } : undefined,
      stack: stackedArea ? 'total' : undefined,
      animationDuration: 1200 + i * 200,
      animationEasing: 'cubicOut',
    }));

    chart.setOption({
      grid: { left: 36, right: 24, top: 30, bottom: 32, containLabel: true },
      legend: {
        top: 0,
        right: 0,
        itemGap: 18,
        textStyle: { color: COLORS.ink2, fontSize: 12 },
        icon: 'roundRect',
        itemWidth: 14,
        itemHeight: 4,
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: COLORS.card,
        borderColor: COLORS.line,
        borderWidth: 1,
        textStyle: { color: COLORS.ink, fontSize: 13, fontFamily: "'Inter',sans-serif" },
        extraCssText: 'box-shadow:0 20px 50px rgba(14,26,38,.12);border-radius:12px;padding:12px 14px',
        axisPointer: { type: 'line', lineStyle: { color: COLORS.line, width: 1, type: 'dashed' } },
        formatter: (params) => {
          const lines = params.map((p) => {
            const sw = `<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${p.color};margin-right:6px"></span>`;
            return `<div style="display:flex;justify-content:space-between;gap:14px;font-size:12.5px;color:${COLORS.ink2}"><span>${sw}${p.seriesName}</span><strong style="color:${COLORS.ink};font-family:'JetBrains Mono'">${fmt(p.value)}</strong></div>`;
          });
          return `<div style="font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:${COLORS.ink3};margin-bottom:6px">${params[0].name}</div>${lines.join('')}`;
        },
      },
      xAxis: {
        type: 'category',
        data: xLabels,
        boundaryGap: false,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: COLORS.ink3, fontSize: 10.5, fontWeight: 500 },
      },
      yAxis: {
        type: 'value',
        min: yMin != null ? yMin : (stackedArea ? 0 : undefined),
        max: yMax != null ? yMax : (stackedArea ? 100 : undefined),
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
      series: echartSeries,
    });

    new ResizeObserver(() => chart.resize()).observe(chartEl);
  }, 0);

  attachInfoButton(root, infoId);
  return root;
}

function hexToRgba(hex, a) {
  const c = hex.replace('#', '');
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}
