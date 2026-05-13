/*
 * Matriz de risco: linhas = (DIMENSAO, VALOR_DIMENSAO), colunas = NIVEL_PROPENSAO,
 * celula = QTD com mapa de calor proporcional ao maior valor da matriz.
 *
 * Aceita dois modos:
 *
 *  Modo A (long, legado das views VW_PROPENSAO_*_X_*):
 *    rows com {dimensionKey, valueKey, levelKey, qtdKey}
 *    Ex: [{DIMENSAO:'SEXO', VALOR_DIMENSAO:'F', NIVEL_PROPENSAO:'Alta', QTD:120}, ...]
 *
 *  Modo B (wide, direto de GOLD.ANALYTICS.PROPENSAO_FINAL_*):
 *    rows com {[col1]:..., [col2]:..., levelKey:..., counterKey?}
 *    + parametro `dimensions: ['SEXO', 'DESC_ESTADO_CIVIL', 'CLASS_ENSINO']`
 *    O componente agrega counts client-side.
 */

import { fmtInt } from '../theme.js';
import { featureLabel } from '../feature_labels.js';
import { attachInfoButton } from './InfoButton.js';

// Niveis canonicos do modelo (RISCO_*) - 4 niveis criados pelo cientista.
// Sempre forcamos esta ordem como colunas da matriz, mesmo quando algum nivel
// nao tem colaboradores no periodo - cliente ve a estrutura completa do modelo.
const NIVEIS_CANONICOS = ['Muito Baixa', 'Baixa', 'Alta', 'Muito Alta'];
// Alias para nomes em masculino caso a base venha com RISCO em masculino.
const NIVEL_ALIAS = {
  'Muito Baixo': 'Muito Baixa',
  'Baixo':       'Baixa',
  'Alto':        'Alta',
  'Muito Alto':  'Muito Alta',
};

// Cada nivel tem sua cor canonica (verde -> verde claro -> laranja -> vermelho).
// A saturacao da celula cresce dentro da coluna conforme o valor absoluto:
//   alpha = 0.15 (clarinho) -> 1.0 (cor cheia) proporcional a value / max_da_coluna.
// Quando o nivel concentra muitos colaboradores, a celula fica saturada -
// vermelho cheio em "Muito Alta" = ponto de atencao real.
const NIVEL_PALETTE = {
  'Muito Baixa': { rgb: [46, 110, 28],   text: '#fff' }, // forest green
  'Baixa':       { rgb: [122, 171, 82],  text: '#fff' }, // moss
  'Alta':        { rgb: [226, 118, 27],  text: '#fff' }, // laranja warn
  'Muito Alta':  { rgb: [210, 58, 58],   text: '#fff' }, // vermelho bad
};

function rgbaForCell(nivel, value, maxOnCol) {
  if (value == null || maxOnCol === 0) return { bg: 'var(--line-2)', color: 'var(--ink-3)' };
  const p = NIVEL_PALETTE[nivel];
  if (!p) return { bg: 'var(--line-2)', color: 'var(--ink-3)' };
  const ratio = value / maxOnCol;
  const alpha = 0.15 + 0.85 * ratio;
  const [r, g, b] = p.rgb;
  const bg = `rgba(${r},${g},${b},${alpha})`;
  return { bg, color: '#fff' };
}

export function RiskMatrix({
  rows,
  // modo A
  dimensionKey, valueKey, qtdKey,
  // modo B
  dimensions, counterKey,
  // ambos
  levelKey,
  title,
  subtitle,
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
  if (infoId) attachInfoButton(root, infoId);

  const wrap = document.createElement('div');
  wrap.style.cssText = 'width:100%;overflow:auto';
  root.appendChild(wrap);

  if (!rows || rows.length === 0) {
    wrap.innerHTML = '<div class="gz-caption" style="text-align:center;padding:30px 0">Sem dados</div>';
    return root;
  }

  // Normaliza para formato comum: [{label, nivel, qtd}]
  // Tambem normaliza niveis em masculino para feminino canonico.
  const flat = (dimensions && dimensions.length)
    ? aggregateWide(rows, dimensions, levelKey, counterKey)
    : aggregateLong(rows, dimensionKey, valueKey, levelKey, qtdKey);
  flat.forEach((r) => { r.nivel = NIVEL_ALIAS[r.nivel] || r.nivel; });

  // Colunas sempre fixas nos 4 niveis canonicos do modelo, mesmo quando algum
  // nivel nao tem colaboradores - cliente ve a estrutura completa.
  // Niveis nao canonicos (se aparecerem) entram ao final.
  const niveisPresentes = [...new Set(flat.map((r) => r.nivel).filter(Boolean))];
  const colunas = [
    ...NIVEIS_CANONICOS,
    ...niveisPresentes.filter((n) => !NIVEIS_CANONICOS.includes(n)),
  ];

  const linhasMap = new Map();
  for (const r of flat) {
    if (!linhasMap.has(r.label)) linhasMap.set(r.label, true);
  }
  const linhas = [...linhasMap.keys()];

  const lookup = new Map();
  for (const r of flat) {
    lookup.set(`${r.label}|${r.nivel}`, (lookup.get(`${r.label}|${r.nivel}`) || 0) + r.qtd);
  }

  // Maximo POR COLUNA - cor da celula reflete saturacao dentro do nivel,
  // nao em comparacao com niveis diferentes (que tem volumes muito distintos).
  const maxPorColuna = new Map();
  for (const c of colunas) {
    let max = 0;
    for (const label of linhasMap.keys()) {
      const v = lookup.get(`${label}|${c}`) || 0;
      if (v > max) max = v;
    }
    maxPorColuna.set(c, max);
  }

  const table = document.createElement('table');
  table.style.cssText = 'border-collapse:separate;border-spacing:4px;width:100%;font-size:12px';

  // Header
  const thead = document.createElement('thead');
  const trh = document.createElement('tr');
  const th0 = document.createElement('th');
  th0.style.cssText = 'text-align:left;padding:6px 10px;color:var(--ink-3);font-weight:600;font-size:11px;letter-spacing:.05em;text-transform:uppercase';
  th0.textContent = 'Perfil';
  trh.appendChild(th0);
  colunas.forEach((c) => {
    const th = document.createElement('th');
    th.style.cssText = 'text-align:center;padding:6px 10px;color:var(--ink-3);font-weight:700;font-size:11px;letter-spacing:.04em;text-transform:uppercase';
    th.textContent = c;
    trh.appendChild(th);
  });
  thead.appendChild(trh);
  table.appendChild(thead);

  // Body
  const tbody = document.createElement('tbody');
  linhas.forEach((label) => {
    const tr = document.createElement('tr');
    const tdLabel = document.createElement('td');
    tdLabel.style.cssText = 'padding:8px 10px;color:var(--ink-2);font-weight:600;background:var(--line-2);border-radius:6px;white-space:nowrap';
    tdLabel.textContent = label;
    tr.appendChild(tdLabel);
    colunas.forEach((c) => {
      const v = lookup.get(`${label}|${c}`);
      const maxOnCol = maxPorColuna.get(c) || 0;
      const td = document.createElement('td');
      const { bg, color } = rgbaForCell(c, v, maxOnCol);
      td.style.cssText = `text-align:center;padding:10px 8px;background:${bg};color:${color};border-radius:6px;font-weight:700;font-family:var(--font-mono);min-width:60px`;
      td.textContent = v == null ? '-' : fmtInt(v);
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  wrap.appendChild(table);

  return root;
}

function aggregateLong(rows, dimensionKey, valueKey, levelKey, qtdKey) {
  const out = [];
  for (const r of rows) {
    if (r[dimensionKey] == null || r[valueKey] == null || r[levelKey] == null) continue;
    out.push({
      label: `${featureLabel(r[dimensionKey])} · ${r[valueKey]}`,
      nivel: r[levelKey],
      qtd: r[qtdKey] || 0,
    });
  }
  return out;
}

function aggregateWide(rows, dimensions, levelKey, counterKey) {
  const out = [];
  for (const dim of dimensions) {
    const dimLabel = featureLabel(dim);
    const map = new Map(); // valor|nivel -> count
    for (const r of rows) {
      const v = r[dim];
      const nivel = r[levelKey];
      if (v == null || nivel == null) continue;
      const k = `${v}||${nivel}`;
      const inc = counterKey ? (r[counterKey] || 1) : 1;
      map.set(k, (map.get(k) || 0) + inc);
    }
    for (const [k, qtd] of map) {
      const [valor, nivel] = k.split('||');
      out.push({
        label: `${dimLabel} · ${valor}`,
        nivel,
        qtd,
      });
    }
  }
  return out;
}
