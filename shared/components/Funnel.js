/*
 * Funil de retencao polished.
 * Cada etapa: track (linha cinza) + fill (gradiente verde) com label e drop entre etapas.
 *
 * Markup baseado no padrao do ranking polished, ajustado para 4 etapas e drop em
 * vermelho-claro entre elas.
 *
 * Uso:
 *   Funnel({
 *     steps: [
 *       { label: '320 admitidos', value: 320, pct: 100 },
 *       { label: '269 ativos em 30 dias', value: 269, pct: 84 },
 *       ...
 *     ],
 *     title: 'Retenção 90 dias · cohort',
 *   })
 */

import { fmtInt, fmtPct, gradientGuima, gradientGuimaDeep } from '../theme.js';
import { attachInfoButton } from './InfoButton.js';

export function Funnel({ steps, title, subtitle, infoId }) {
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

  if (!steps || steps.length === 0) {
    const empty = document.createElement('div');
    empty.style.cssText = 'text-align:center;padding:30px 0;color:var(--ink-3);font-size:13px';
    empty.textContent = 'Sem dados para o funil';
    root.appendChild(empty);
    attachInfoButton(root, infoId);
    return root;
  }

  const container = document.createElement('div');
  container.style.cssText = 'display:flex;flex-direction:column;gap:14px;padding:4px 0';
  root.appendChild(container);

  steps.forEach((s, i) => {
    const pct = s.pct != null ? s.pct : (steps[0].value ? (s.value / steps[0].value) * 100 : 0);
    const isFirst = i === 0;

    const step = document.createElement('div');
    step.className = 'gz-funnel-step';

    const labelRow = document.createElement('div');
    labelRow.className = 'gz-funnel-label-row';
    labelRow.innerHTML = `
      <span class="gz-funnel-label">${s.label}</span>
      <span class="gz-funnel-pct">${pct.toFixed(0)}%</span>
    `;
    step.appendChild(labelRow);

    const track = document.createElement('div');
    track.className = 'gz-funnel-track';
    const fill = document.createElement('div');
    fill.className = 'gz-funnel-fill';
    fill.style.background = isFirst ? gradientGuimaDeep() : gradientGuima();
    fill.style.transitionDelay = `${i * 100}ms`;
    fill.style.width = '0%';
    track.appendChild(fill);
    step.appendChild(track);

    container.appendChild(step);

    // Animacao da barra (raF dupla pra garantir layout antes da transicao)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        fill.style.width = `${pct}%`;
      });
    });

    // Drop entre etapas. Importante: usar os pcts ja arredondados (como exibidos)
    // para que o numero da seta bata com a aritmetica visivel: 83% - 80% = 3 p.p.
    // Se calcularmos com pcts crus (83.33 - 79.80 = 3.54 -> arredonda pra 4), fica
    // inconsistente com o que o usuario ve nas barras.
    if (i < steps.length - 1) {
      const nextPct = steps[i + 1].pct != null ? steps[i + 1].pct : (steps[0].value ? (steps[i + 1].value / steps[0].value) * 100 : 0);
      const dropRounded = Math.round(pct) - Math.round(nextPct);
      if (dropRounded > 0) {
        const dropEl = document.createElement('div');
        dropEl.className = 'gz-funnel-drop';
        dropEl.innerHTML = `↓ <span>-${dropRounded} p.p.</span>`;
        container.appendChild(dropEl);
      }
    }
  });

  attachInfoButton(root, infoId);
  return root;
}
