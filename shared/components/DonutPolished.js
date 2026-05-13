/*
 * Donut chart polido com paleta GUIMA categorica.
 * Mostra ate 7 fatias, agrupando o resto em "Outros".
 */

import * as echarts from 'echarts/core';
import { PieChart } from 'echarts/charts';
import { TooltipComponent, LegendComponent, TitleComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { COLORS, CATEGORICAL, echartsTheme, fmtInt, fmtPct } from '../theme.js';
import { attachInfoButton } from './InfoButton.js';

echarts.use([PieChart, TooltipComponent, LegendComponent, TitleComponent, CanvasRenderer]);
echarts.registerTheme('guima', echartsTheme);

export function DonutPolished({ rows, labelKey, valueKey, title, subtitle, maxSlices = 7, valueFormat = 'int', infoId }) {
  const root = document.createElement('div');
  root.className = 'gz-panel';
  root.style.minHeight = '340px';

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
  chartEl.style.height = '340px';
  root.appendChild(chartEl);

  const sorted = [...rows]
    .filter((r) => r[labelKey] != null && r[valueKey] != null)
    .sort((a, b) => (b[valueKey] || 0) - (a[valueKey] || 0));

  const visible = sorted.slice(0, maxSlices);
  const rest = sorted.slice(maxSlices);
  const restSum = rest.reduce((acc, r) => acc + (r[valueKey] || 0), 0);
  if (restSum > 0) {
    visible.push({ [labelKey]: 'Outros', [valueKey]: restSum });
  }

  const total = visible.reduce((acc, r) => acc + (r[valueKey] || 0), 0);
  const fmt = valueFormat === 'pct' ? fmtPct : fmtInt;

  setTimeout(() => {
    const chart = echarts.init(chartEl, 'guima', { renderer: 'canvas' });
    chart.setOption({
      tooltip: {
        trigger: 'item',
        formatter: (p) => `<strong>${p.name}</strong><br/>${fmt(p.value)} (${fmtPct(p.percent, 1)})`,
      },
      legend: {
        orient: 'vertical',
        right: '4%',
        top: 'middle',
        textStyle: { color: COLORS.ink2, fontSize: 13 },
        itemGap: 14,
        icon: 'circle',
        formatter: (name) => {
          const item = visible.find((r) => r[labelKey] === name);
          if (!item) return name;
          const pct = (item[valueKey] / total) * 100;
          return `${name}  {gray|(${fmtPct(pct, 0)})}`;
        },
        textStyle: {
          color: COLORS.ink2,
          fontSize: 13,
          rich: {
            gray: { color: COLORS.ink3, fontSize: 12, fontWeight: 600 },
          },
        },
      },
      series: [{
        type: 'pie',
        radius: ['58%', '88%'],
        center: ['32%', '50%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderColor: COLORS.card,
          borderWidth: 2,
          borderRadius: 4,
        },
        label: { show: false },
        labelLine: { show: false },
        data: visible.map((r, i) => ({
          name: r[labelKey],
          value: r[valueKey],
          itemStyle: { color: CATEGORICAL[i % CATEGORICAL.length] },
        })),
        animationType: 'expansion',
        animationEasing: 'cubicOut',
        animationDuration: 1000,
      }],
      graphic: [{
        type: 'text',
        left: '32%',
        top: '50%',
        style: {
          text: fmt(total),
          textAlign: 'center',
          textVerticalAlign: 'middle',
          fontSize: 28,
          fontWeight: 800,
          fill: COLORS.ink,
          fontFamily: 'inherit',
        },
        z: 10,
      }, {
        type: 'text',
        left: '32%',
        top: '50%',
        style: {
          text: 'TOTAL',
          textAlign: 'center',
          textVerticalAlign: 'top',
          fontSize: 10,
          fontWeight: 700,
          fill: COLORS.ink3,
          fontFamily: 'inherit',
        },
        position: [0, 22],
        z: 10,
      }],
    });
    new ResizeObserver(() => chart.resize()).observe(chartEl);
  }, 0);

  attachInfoButton(root, infoId);
  return root;
}
