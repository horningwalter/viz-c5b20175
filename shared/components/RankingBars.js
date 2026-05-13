/*
 * Ranking polished: numeracao 01/02/03 + dot de status + barra com tier + trend pill.
 *
 * polarity:
 *   'higherIsBetter': top = melhores. Barras verdes, dot por valor.
 *   'higherIsBad':    top = piores (criticos). Barras vermelho/laranja por valor.
 *   'neutral':        comparacao categorica sem julgamento de valor. Todas as barras
 *                     em verde GUIMA, sem dot critico, sem tier. Adequado para
 *                     "tipo de servico", "cargos", etc, onde o ranking serve para
 *                     comparar magnitudes entre categorias, nao para alarmar.
 *
 * tierBy: define o que decide a cor (dot/barra/valor):
 *   'value' (default): cor baseada no valor absoluto vs warnAt/badAt.
 *                      Ex: filial com taxa >= 8% = vermelha, >= 5% = laranja, < 5% = verde.
 *   'trend':           cor baseada na variacao (trendKey).
 *                      Em higherIsBad: trend>0 = vermelha (piorou), trend<0 = verde (melhorou).
 *                      Em higherIsBetter: trend<0 = vermelha, trend>0 = verde.
 *                      Util quando o que importa e a direcao, nao a magnitude atual.
 *
 * Props opcionais:
 *   - warnAt, badAt: limites para tierBy='value'; default 5 / 8 (em pct).
 *   - trendKey: chave do campo com a variacao (em p.p. ou unidade da metrica).
 *               Obrigatorio se tierBy='trend'.
 *   - trendBadAt, trendWarnAt: thresholds absolutos para tierBy='trend'.
 *               Defaults: bad >= 1.0, warn >= 0.3 (em p.p.). Sob tier 'ok' caso melhorou.
 */

import { fmtPct, fmtInt } from '../theme.js';
import { attachInfoButton } from './InfoButton.js';

export function RankingBars({
  rows, labelKey, valueKey, trendKey,
  title, subtitle,
  top = 10, fmt = 'pct',
  polarity = 'higherIsBetter',
  warnAt = 5, badAt = 8,
  tierBy = 'value',
  trendWarnAt = 0.3,
  trendBadAt = 1.0,
  tools,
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

  const sorted = [...rows]
    .filter((r) => r[valueKey] != null)
    .sort((a, b) => b[valueKey] - a[valueKey])
    .slice(0, top);

  const max = sorted.length ? sorted[0][valueKey] : 1;
  const fmtFn = fmt === 'pct' ? fmtPct : fmtInt;

  const list = document.createElement('div');
  list.className = 'gz-ranking';

  if (sorted.length === 0) {
    list.innerHTML = '<div class="gz-caption" style="text-align:center;padding:30px 0">Sem dados no período</div>';
    root.appendChild(list);
    attachInfoButton(root, infoId);
    return root;
  }

  sorted.forEach((row, i) => {
    const value = row[valueKey];
    const pct = (value / max) * 100;
    const trend = trendKey ? row[trendKey] : null;

    // Tier define a cor (dot/barra/valor). Duas fontes:
    //   tierBy='value': cor baseada no valor absoluto vs warnAt/badAt
    //   tierBy='trend': cor baseada na variacao (trend)
    // Em polarity='neutral' pula o tier (todas as barras ficam em verde GUIMA).
    let tier = '';
    if (polarity === 'neutral') {
      tier = ''; // sem dot, sem cor critica; barra cai no gradiente verde default
    } else if (tierBy === 'trend' && trend != null && !isNaN(trend)) {
      const directionIsBad = polarity === 'higherIsBad' ? trend > 0 : trend < 0;
      const magnitude = Math.abs(trend);
      if (directionIsBad) {
        if (magnitude >= trendBadAt)       tier = 'bad';
        else if (magnitude >= trendWarnAt) tier = 'warn';
        else                                tier = 'ok';
      } else {
        tier = 'ok';
      }
    } else if (polarity === 'higherIsBad') {
      // Em rankings "pior em cima": verde so quando a filial melhorou em
      // relacao ao periodo anterior (trend negativo). Sem trend disponivel,
      // valores baixos nao ficam verde por default - tom de alerta atenuado.
      if (value >= badAt) tier = 'bad';
      else if (trend != null && trend < 0) tier = 'ok';
      else tier = 'warn';
    }

    const trendArrow = trend == null ? '' : (trend > 0 ? '▲' : (trend < 0 ? '▼' : '•'));
    // Direcao "boa" depende da polaridade
    const trendIsGood = trend == null ? null : (polarity === 'higherIsBad' ? trend < 0 : trend > 0);
    const trendCls = trend == null ? '' : (trendIsGood ? 'down' : 'up');
    const trendStr = trend == null ? '' : Math.abs(trend).toFixed(1).replace('.', ',');
    const trendSuffix = fmt === 'pct' ? 'p.p.' : '';
    const isTopTier = i < 3;
    const topClass = isTopTier ? (polarity === 'higherIsBad' ? 'top negative' : 'top') : '';

    const barClass = tier || (polarity === 'higherIsBad' ? 'negative' : '');

    const rowEl = document.createElement('div');
    rowEl.className = 'gz-rank-row';
    rowEl.innerHTML = `
      ${tier ? `<span class="gz-rank-status ${tier}"></span>` : ''}
      <div class="gz-rank-num ${topClass}">${String(i + 1).padStart(2, '0')}</div>
      <div class="gz-rank-body">
        <div class="gz-rank-name-row">
          <div class="gz-rank-name" title="${row[labelKey]}">${row[labelKey]}</div>
          ${trend != null ? `<div class="gz-rank-trend ${trendCls}">${trendArrow} ${trendStr} ${trendSuffix}</div>` : ''}
        </div>
        <div class="gz-rank-bar-track">
          <div class="gz-rank-bar-fill ${barClass}" style="width:0;transition-delay:${i * 55}ms"></div>
        </div>
      </div>
      <div class="gz-rank-value ${tier}">${fmtFn(value)}</div>
    `;
    list.appendChild(rowEl);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        rowEl.querySelector('.gz-rank-bar-fill').style.width = `${pct}%`;
      });
    });
  });

  root.appendChild(list);
  attachInfoButton(root, infoId);
  return root;
}
