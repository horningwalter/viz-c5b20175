/*
 * Heatmap grid polished: matriz X x Y, intensidade de cor = metrica.
 * Paleta sequencial GUIMA ou laranja-vermelho conforme polaridade.
 *
 * O cellSize e calculado dinamicamente a partir da largura disponivel do container,
 * com clamp entre 28 e 64 px. Isso faz o heatmap preencher todo o espaco do panel
 * sem ficar minusculo num grid largo. ResizeObserver re-renderiza no resize.
 */

import * as d3 from 'd3';
import { COLORS, fmtPct, fmtAnoMes, sequentialForPolarity } from '../theme.js';
import { attachInfoButton } from './InfoButton.js';

export function HeatmapGrid({ rows, xKey, yKey, valueKey, title, subtitle, xFormat = 'anomes', valFmt = 'pct', polarity = 'higherIsBetter', infoId }) {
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

  const wrap = document.createElement('div');
  wrap.className = 'gz-heatmap-wrap';
  root.appendChild(wrap);

  const xVals = [...new Set(rows.map((r) => r[xKey]))].sort();
  const yVals = [...new Set(rows.map((r) => r[yKey]))];
  const lookup = new Map();
  for (const r of rows) lookup.set(`${r[xKey]}|${r[yKey]}`, r[valueKey]);

  const values = rows.map((r) => r[valueKey]).filter((v) => v != null);
  const palette = sequentialForPolarity(polarity);
  const colorScale = d3.scaleQuantize()
    .domain(d3.extent(values))
    .range(palette);

  const fmtX = xFormat === 'anomes' ? fmtAnoMes : (v) => v;
  const fmtV = valFmt === 'pct' ? fmtPct : (v) => v?.toLocaleString('pt-BR') ?? '-';

  // Tooltip compartilhado (uma so instancia no body)
  let tip = document.querySelector('.gz-tooltip-shared');
  if (!tip) {
    tip = document.createElement('div');
    tip.className = 'gz-tooltip gz-tooltip-shared';
    document.body.appendChild(tip);
  }

  const labelW = 150;
  const labelH = 36;   // labels horizontais, pouco espaco vertical
  const padR = 24;
  const padB = 16;
  const padT = 8;
  const gap = 4;
  const MIN_CELL = 44;  // largura minima da celula para caber "mai/25" horizontal
  const MAX_CELL = 80;

  function draw() {
    wrap.innerHTML = '';

    const availW = wrap.clientWidth || 600;
    const cellByW = Math.floor((availW - labelW - padR) / xVals.length);
    const cellSize = Math.max(MIN_CELL, Math.min(MAX_CELL, cellByW));

    const svgW = labelW + xVals.length * cellSize + padR;
    const svgH = padT + labelH + yVals.length * cellSize + padB;

    const svg = d3.select(wrap).append('svg')
      .attr('width', svgW)
      .attr('height', svgH)
      .style('overflow', 'visible');

    // Labels do eixo X horizontais (texto reto, centralizado na coluna).
    // MIN_CELL = 44 garante espaco horizontal para "mai/25" sem rotacao.
    const xLabelY = padT + labelH - 10;
    svg.selectAll('.xlabel').data(xVals).enter().append('text')
      .attr('class', 'xlabel')
      .attr('x', (_, i) => labelW + i * cellSize + cellSize / 2)
      .attr('y', xLabelY)
      .attr('text-anchor', 'middle')
      .style('font-size', '11px')
      .style('fill', COLORS.ink3)
      .style('font-family', 'inherit')
      .style('font-weight', '600')
      .text((d) => fmtX(d));

    // Labels do eixo Y
    svg.selectAll('.ylabel').data(yVals).enter().append('text')
      .attr('class', 'ylabel')
      .attr('x', labelW - 12)
      .attr('y', (_, i) => padT + labelH + i * cellSize + cellSize / 2 + 4)
      .attr('text-anchor', 'end')
      .style('font-size', '12px')
      .style('fill', COLORS.ink2)
      .style('font-family', 'inherit')
      .style('font-weight', '600')
      .text((d) => d);

    // Celulas
    const cellsData = [];
    for (let yi = 0; yi < yVals.length; yi++) {
      for (let xi = 0; xi < xVals.length; xi++) {
        cellsData.push({
          x: xVals[xi],
          y: yVals[yi],
          v: lookup.get(`${xVals[xi]}|${yVals[yi]}`) ?? null,
          xi, yi,
        });
      }
    }

    svg.selectAll('.cell').data(cellsData).enter().append('rect')
      .attr('class', 'cell')
      .attr('x', (d) => labelW + d.xi * cellSize + gap / 2)
      .attr('y', (d) => padT + labelH + d.yi * cellSize + gap / 2)
      .attr('width', cellSize - gap)
      .attr('height', cellSize - gap)
      .attr('rx', 4)
      .attr('fill', (d) => d.v == null ? COLORS.line2 : colorScale(d.v))
      .style('cursor', 'pointer')
      .style('opacity', 0)
      .transition()
      .duration(500)
      .delay((d) => (d.xi + d.yi) * 12)
      .style('opacity', 1);

    svg.selectAll('.cell')
      .on('mousemove', function (e, d) {
        tip.innerHTML = `<div class="gz-tip-title">${d.y}</div><div class="gz-tip-row"><span>${fmtX(d.x)}</span><strong>${fmtV(d.v)}</strong></div>`;
        tip.style.display = 'block';
        tip.style.left = (e.clientX + 14) + 'px';
        tip.style.top = (e.clientY - 10) + 'px';
        d3.select(this).attr('stroke', COLORS.guimaD).attr('stroke-width', 1.8);
      })
      .on('mouseout', function () {
        tip.style.display = 'none';
        d3.select(this).attr('stroke', null);
      });
  }

  // Render inicial no proximo tick (garante que wrap esta no DOM com largura)
  setTimeout(draw, 0);
  // E re-renderiza no resize do container
  new ResizeObserver(draw).observe(wrap);

  attachInfoButton(root, infoId);
  return root;
}
