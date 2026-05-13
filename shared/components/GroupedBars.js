/*
 * GroupedBars: barras agrupadas para comparacao pareada entre 2 periodos.
 *
 * Caso de uso: comparar uma metrica entre periodos curtos (tri atual vs tri anterior)
 * para cada categoria (turno, tipo de servico, cargo, etc).
 *
 * Layout: cada grupo (categoria) ocupa uma linha. Dentro da linha, duas barras
 * lado a lado: base (cinza) + atual (colorida). Mostra delta em p.p.
 *
 * Exemplo (Turnover por turno · trimestre):
 *   Manha   ├──────────────┤ 3,1%        (tri anterior, cinza)
 *           ├────────────────┤ 3,5%      (tri atual, colorida)
 *           ▲ +0,4 p.p.
 *
 * polarity: 'higherIsBad' (default para turnover/absenteismo)
 *   - alta entre periodos = pill vermelha
 *   - queda = pill verde
 *
 * Props:
 *   rows: array de objetos
 *   labelKey: campo com nome da categoria
 *   currentKey: campo com valor do periodo atual
 *   baseKey: campo com valor do periodo base (comparacao)
 *   currentLabel, baseLabel: titulos curtos para a legenda (ex: 'Tri atual', 'Tri anterior')
 *   title, subtitle: textos do panel
 *   fmt: 'pct' (default) | 'int'
 *   polarity: 'higherIsBad' (default) | 'higherIsBetter'
 *     - controla a cor da pill de delta (subiu/desceu = bom ou ruim)
 *     - controla a cor da barra current quando currentGradient nao for passado
 *   currentGradient: gradiente CSS customizado para a barra current (string).
 *     Quando passado, sobrescreve o gradiente de polarity. Util para casos
 *     onde a magnitude nao deve sugerir "bom/ruim" mas a variação ainda interessa.
 *   infoId: para o botao "i"
 */

import { fmtPct, fmtInt, polarityColors, gradientGuima } from '../theme.js';
import { attachInfoButton } from './InfoButton.js';

export function GroupedBars({
  rows, labelKey,
  currentKey, baseKey,
  currentLabel = 'Atual',
  baseLabel = 'Anterior',
  title, subtitle,
  fmt = 'pct',
  polarity = 'higherIsBad',
  currentGradient,
  currentColorBy = 'fixed', // 'fixed' | 'trend'
  trendBadAt = 1.0,         // delta a partir do qual a barra fica vermelha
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

  // Cores: pill de delta segue polarity; barra current pode usar gradiente custom
  // ou cor derivada do trend (quando currentColorBy='trend').
  const pol = polarityColors(polarity);
  const defaultGrad = currentGradient || pol.gradientStr;

  // Gradientes por tier para currentColorBy='trend'
  const TREND_GRADS = {
    bad:  'linear-gradient(90deg, #E88080, #D23A3A)',
    warn: 'linear-gradient(90deg, #F5B876, #E2761B)',
    ok:   'linear-gradient(90deg, #A3D68A, #5CB637)',
  };

  function pickCurrentGrad(delta) {
    if (currentColorBy !== 'trend' || delta == null || isNaN(delta)) return defaultGrad;
    const directionIsBad = polarity === 'higherIsBad' ? delta > 0 : delta < 0;
    // Qualquer movimento "bom" (delta <= 0 em higherIsBad) e verde, sem gradacao.
    if (!directionIsBad) return TREND_GRADS.ok;
    // Movimento "ruim" cresce em severidade: laranja ate trendBadAt, vermelho a partir.
    const magnitude = Math.abs(delta);
    if (magnitude >= trendBadAt) return TREND_GRADS.bad;
    return TREND_GRADS.warn;
  }

  const legend = document.createElement('div');
  legend.className = 'gz-grouped-legend';
  if (currentColorBy === 'trend') {
    legend.innerHTML = `
      <span class="gz-grouped-leg-item"><span class="gz-grouped-leg-swatch base"></span>${baseLabel}</span>
      <span class="gz-grouped-leg-item">${currentLabel}, cor pela variação:</span>
      <span class="gz-grouped-leg-item"><span class="gz-grouped-leg-swatch" style="background:${TREND_GRADS.ok}"></span>estável ou melhorou</span>
      <span class="gz-grouped-leg-item"><span class="gz-grouped-leg-swatch" style="background:${TREND_GRADS.warn}"></span>piorou</span>
      <span class="gz-grouped-leg-item"><span class="gz-grouped-leg-swatch" style="background:${TREND_GRADS.bad}"></span>piorou muito</span>
    `;
  } else {
    legend.innerHTML = `
      <span class="gz-grouped-leg-item"><span class="gz-grouped-leg-swatch base"></span>${baseLabel}</span>
      <span class="gz-grouped-leg-item"><span class="gz-grouped-leg-swatch current" style="background:${defaultGrad}"></span>${currentLabel}</span>
    `;
  }
  root.appendChild(legend);

  const list = document.createElement('div');
  list.className = 'gz-grouped';

  const fmtFn = fmt === 'pct' ? fmtPct : fmtInt;
  // Escala global: maior valor entre as duas series
  const allValues = rows.flatMap((r) => [r[currentKey], r[baseKey]]).filter((v) => v != null);
  const maxV = Math.max(1, ...allValues);

  rows.forEach((row, i) => {
    const current = row[currentKey];
    const base = row[baseKey];
    const delta = (current != null && base != null) ? (current - base) : null;

    // Tier do delta. Quando currentColorBy='trend', alinha pill com cor da barra
    // (ok/warn/bad por magnitude). Caso contrario, mantem comportamento antigo
    // (so ok ou bad, baseado em direcao).
    let deltaCls = '';
    if (delta != null && !isNaN(delta)) {
      if (currentColorBy === 'trend') {
        const directionIsBad = polarity === 'higherIsBad' ? delta > 0 : delta < 0;
        if (!directionIsBad) {
          deltaCls = 'ok';
        } else {
          const magnitude = Math.abs(delta);
          if (magnitude >= trendBadAt) deltaCls = 'bad';
          else                          deltaCls = 'warn';
        }
      } else {
        const isGood = polarity === 'higherIsBad' ? delta < 0 : delta > 0;
        deltaCls = isGood ? 'ok' : 'bad';
      }
    }
    const deltaArrow = delta == null ? '' : (delta < 0 ? '▼' : (delta > 0 ? '▲' : '•'));
    const deltaStr = delta == null ? '' : Math.abs(delta).toFixed(1).replace('.', ',');
    const deltaSuffix = fmt === 'pct' ? 'p.p.' : '';
    const pctBase    = base    != null ? (base    / maxV) * 100 : 0;
    const pctCurrent = current != null ? (current / maxV) * 100 : 0;

    const group = document.createElement('div');
    group.className = 'gz-grouped-row';
    const rowCurrentGrad = pickCurrentGrad(delta);
    group.innerHTML = `
      <div class="gz-grouped-label">${row[labelKey]}</div>
      <div class="gz-grouped-bars">
        <div class="gz-grouped-bar-pair">
          <div class="gz-grouped-bar-track"><div class="gz-grouped-bar-fill base" style="width:0;transition-delay:${i * 60}ms"></div></div>
          <span class="gz-grouped-bar-val">${base != null ? fmtFn(base) : '-'}</span>
        </div>
        <div class="gz-grouped-bar-pair">
          <div class="gz-grouped-bar-track"><div class="gz-grouped-bar-fill current" style="width:0;background:${rowCurrentGrad};transition-delay:${i * 60 + 30}ms"></div></div>
          <span class="gz-grouped-bar-val">${current != null ? fmtFn(current) : '-'}</span>
        </div>
      </div>
      ${delta != null ? `<div class="gz-grouped-delta ${deltaCls}">${deltaArrow} ${delta < 0 ? '-' : '+'}${deltaStr} ${deltaSuffix}</div>` : '<div></div>'}
    `;
    list.appendChild(group);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        group.querySelector('.gz-grouped-bar-fill.base').style.width = `${pctBase}%`;
        group.querySelector('.gz-grouped-bar-fill.current').style.width = `${pctCurrent}%`;
      });
    });
  });

  if (rows.length === 0) {
    list.innerHTML = '<div class="gz-caption" style="text-align:center;padding:30px 0">Sem dados no período</div>';
  }

  root.appendChild(list);
  attachInfoButton(root, infoId);
  return root;
}
