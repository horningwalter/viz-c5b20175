/*
 * Tabela de risco - agrega colaboradores por uma dimensao (ex: COD_CENTRO_CUSTO)
 * e mostra, em cada linha, a distribuicao do RISCO (4 niveis canonicos) + total.
 *
 * Pensada para casos onde a dimensao tem alta cardinalidade (ex: ~3.000 centros
 * de custo da Guima) e a matriz tradicional fica inviavel. Estilo visual igual
 * a "Detalhamento": busca por nome/codigo, ordenacao clicavel, janela limitada.
 *
 * Por padrao ordena por "Muito Alta" desc - cliente ve em cima os pontos de
 * atencao reais.
 *
 * Params:
 *   - rows: array de objetos da PROPENSAO_FINAL_*
 *   - dimensionKey: chave da dimensao a agrupar (ex: 'p_centro_custo' ou 'COD_CENTRO_CUSTO')
 *   - levelKey: chave do nivel de risco (ex: 'p_risco' ou 'RISCO_TURNOVER')
 *   - title, subtitle
 *   - limit: maximo de linhas exibidas (default 100)
 *   - dimensionLabel: label exibido na coluna da dimensao (ex: 'Centro de custo')
 */

import { fmtInt } from '../theme.js';
import { featureLabel } from '../feature_labels.js';
import { attachInfoButton } from './InfoButton.js';

const NIVEIS_CANONICOS = ['Muito Baixa', 'Baixa', 'Alta', 'Muito Alta'];
const NIVEL_ALIAS = {
  'Muito Baixo': 'Muito Baixa',
  'Baixo':       'Baixa',
  'Alto':        'Alta',
  'Muito Alto':  'Muito Alta',
};
const NIVEL_PALETTE = {
  'Muito Baixa': { rgb: [46, 110, 28],   text: '#fff' },
  'Baixa':       { rgb: [122, 171, 82],  text: '#fff' },
  'Alta':        { rgb: [226, 118, 27],  text: '#fff' },
  'Muito Alta':  { rgb: [210, 58, 58],   text: '#fff' },
};

function rgbaForCell(nivel, value, maxOnCol) {
  if (value == null || !maxOnCol) return { bg: 'var(--line-2)', color: 'var(--ink-3)' };
  const p = NIVEL_PALETTE[nivel];
  if (!p) return { bg: 'var(--line-2)', color: 'var(--ink-3)' };
  const ratio = value / maxOnCol;
  const alpha = 0.15 + 0.85 * ratio;
  const [r, g, b] = p.rgb;
  const bg = `rgba(${r},${g},${b},${alpha})`;
  return { bg, color: '#fff' };
}

export function RiskTable({
  rows,
  dimensionKey,
  levelKey,
  title,
  subtitle,
  limit = 100,
  dimensionLabel,
  infoId,
}) {
  const root = document.createElement('div');
  root.className = 'gz-panel';

  // Estado mutavel local
  const state = {
    sortKey: 'Muito Alta',
    sortDir: 'desc',
    search: '',
  };

  const header = document.createElement('div');
  header.className = 'gz-panel-header';
  header.innerHTML = `
    <div>
      <div class="gz-panel-title">${title || ''}</div>
      ${subtitle ? `<div class="gz-panel-subtitle">${subtitle}</div>` : ''}
    </div>
    <div class="gz-panel-tools">
      <input type="search" class="gz-search" placeholder="Buscar ${dimensionLabel ? dimensionLabel.toLowerCase() : 'valor'}..." aria-label="Buscar" />
    </div>
  `;
  root.appendChild(header);
  if (infoId) attachInfoButton(root, infoId);

  if (!rows || rows.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'gz-caption';
    empty.style.cssText = 'text-align:center;padding:30px 0';
    empty.textContent = 'Sem dados';
    root.appendChild(empty);
    return root;
  }

  // Agrega: para cada valor da dimensao, conta por nivel.
  const aggMap = new Map(); // valor -> { 'Muito Baixa': n, 'Baixa': n, 'Alta': n, 'Muito Alta': n, total: n }
  for (const r of rows) {
    const v = r[dimensionKey];
    let nivel = r[levelKey];
    if (v == null || nivel == null) continue;
    nivel = NIVEL_ALIAS[nivel] || nivel;
    if (!NIVEIS_CANONICOS.includes(nivel)) continue;
    if (!aggMap.has(v)) {
      aggMap.set(v, { 'Muito Baixa': 0, 'Baixa': 0, 'Alta': 0, 'Muito Alta': 0, total: 0 });
    }
    const cell = aggMap.get(v);
    cell[nivel] += 1;
    cell.total += 1;
  }

  const agregados = Array.from(aggMap.entries()).map(([valor, cells]) => ({
    valor,
    ...cells,
  }));

  // Maximo por coluna pra escala de cor proporcional
  const maxPorColuna = {};
  for (const c of NIVEIS_CANONICOS) {
    maxPorColuna[c] = agregados.reduce((max, r) => (r[c] > max ? r[c] : max), 0);
  }
  const maxTotal = agregados.reduce((max, r) => (r.total > max ? r.total : max), 0);

  const wrap = document.createElement('div');
  wrap.className = 'gz-tabela-wrap gz-tabela-wrap-compact';

  const table = document.createElement('table');
  table.className = 'gz-tabela-detalhe gz-tabela-sortable';

  // Header
  const thead = document.createElement('thead');
  const trHead = document.createElement('tr');
  const headers = [
    { key: 'valor', label: featureLabel(dimensionKey).toUpperCase() || (dimensionLabel || 'VALOR').toUpperCase(), align: 'left' },
    ...NIVEIS_CANONICOS.map((n) => ({ key: n, label: n.toUpperCase(), align: 'right', numeric: true })),
    { key: 'total', label: 'TOTAL', align: 'right', numeric: true },
  ];
  headers.forEach((h) => {
    const th = document.createElement('th');
    th.dataset.key = h.key;
    if (h.align === 'right') th.style.textAlign = 'right';
    th.innerHTML = `<span class="gz-th-label">${h.label}</span><span class="gz-th-arrow"></span>`;
    th.addEventListener('click', () => {
      if (state.sortKey === h.key) {
        state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortKey = h.key;
        state.sortDir = h.numeric ? 'desc' : 'asc';
      }
      redesenhar();
    });
    trHead.appendChild(th);
  });
  thead.appendChild(trHead);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  table.appendChild(tbody);

  wrap.appendChild(table);
  root.appendChild(wrap);

  const note = document.createElement('div');
  note.className = 'gz-caption gz-tabela-note';
  root.appendChild(note);

  const input = header.querySelector('.gz-search');
  input.addEventListener('input', (e) => {
    state.search = String(e.target.value || '').trim().toLowerCase();
    redesenhar();
  });

  function redesenhar() {
    let filtradas = agregados;
    if (state.search) {
      filtradas = agregados.filter((r) =>
        String(r.valor).toLowerCase().includes(state.search)
      );
    }

    const dir = state.sortDir === 'asc' ? 1 : -1;
    const ordenadas = [...filtradas].sort((a, b) => {
      const va = a[state.sortKey];
      const vb = b[state.sortKey];
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      if (typeof va === 'number') return (va - vb) * dir;
      return String(va).localeCompare(String(vb), 'pt-BR', { numeric: true }) * dir;
    });

    const limitadas = ordenadas.slice(0, limit);

    tbody.innerHTML = '';
    limitadas.forEach((r) => {
      const tr = document.createElement('tr');
      const totalCell = (() => {
        // Total nao usa paleta de risco - so background neutro proporcional
        const ratio = maxTotal ? r.total / maxTotal : 0;
        const alpha = 0.08 + 0.32 * ratio;
        return `style="text-align:right;font-family:var(--font-mono);font-weight:700;background:rgba(14,26,38,${alpha.toFixed(3)});color:var(--ink)"`;
      })();
      const cellsHtml = NIVEIS_CANONICOS.map((n) => {
        const v = r[n];
        const { bg, color } = rgbaForCell(n, v, maxPorColuna[n]);
        return `<td style="text-align:right;font-family:var(--font-mono);font-weight:700;background:${bg};color:${color};border-radius:6px">${v > 0 ? fmtInt(v) : '<span style="color:var(--ink-4)">-</span>'}</td>`;
      }).join('');
      tr.innerHTML = `
        <td class="mono"><strong>${r.valor}</strong></td>
        ${cellsHtml}
        <td ${totalCell}>${fmtInt(r.total)}</td>
      `;
      tbody.appendChild(tr);
    });

    // Indicador de ordenacao
    table.querySelectorAll('thead th').forEach((th) => {
      const arrow = th.querySelector('.gz-th-arrow');
      arrow.textContent = '';
      th.classList.remove('sorted-asc', 'sorted-desc');
      if (th.dataset.key === state.sortKey) {
        th.classList.add(state.sortDir === 'asc' ? 'sorted-asc' : 'sorted-desc');
        arrow.textContent = state.sortDir === 'asc' ? '▲' : '▼';
      }
    });

    if (state.search) {
      note.textContent = `${fmtInt(filtradas.length)} encontrados · exibindo ${fmtInt(limitadas.length)}`;
    } else if (agregados.length > limit) {
      note.textContent = `Exibindo ${fmtInt(limit)} de ${fmtInt(agregados.length)} ${dimensionLabel ? dimensionLabel.toLowerCase() + 's' : 'valores'} (ordenado por ${state.sortKey})`;
    } else {
      note.textContent = `${fmtInt(agregados.length)} ${dimensionLabel ? dimensionLabel.toLowerCase() + 's' : 'valores'}`;
    }
  }

  redesenhar();
  return root;
}
