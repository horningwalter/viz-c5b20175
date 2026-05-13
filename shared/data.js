/*
 * Helpers para parsear o objeto `data` que o dscc entrega.
 *
 * O Looker Studio envia os dados num formato denso (tables -> rows -> celulas indexadas).
 * Estes helpers convertem para arrays de objetos `{ campo: valor }` faceis de consumir.
 *
 * O dataset que cada viz recebe e definido pelo manifest.json.
 */

/**
 * Converte uma "tabela" do dscc (DEFAULT, comparison, etc) para array de objetos.
 *
 * @param {Object} data - objeto recebido em dscc.subscribeToData.
 * @param {string} tableId - id da tabela no manifest (ex: 'DEFAULT').
 * @returns {Array<Object>} linhas como objetos {campo: valor}.
 */
export function rowsAsObjects(data, tableId = 'DEFAULT') {
  if (!data || !data.tables || !data.tables[tableId]) return [];
  return data.tables[tableId];
}

/**
 * Extrai um unico valor escalar (primeira linha, primeira metrica).
 * Util para KPIs.
 */
export function firstScalar(data, tableId = 'DEFAULT', metricKey) {
  const rows = rowsAsObjects(data, tableId);
  if (rows.length === 0) return null;
  const row = rows[0];
  if (metricKey && metricKey in row) return row[metricKey];
  // fallback: primeira chave que comeca com "metric" ou eh numerica
  for (const [k, v] of Object.entries(row)) {
    if (typeof v === 'number') return v;
  }
  return null;
}

/**
 * Extrai filtros aplicados (chega via `data.fields` ou `data.style`).
 * Retorna objeto { fieldName: value }.
 */
export function getFilters(data) {
  if (!data || !data.interactions) return {};
  const filters = {};
  for (const [key, interaction] of Object.entries(data.interactions)) {
    if (interaction.value && interaction.value.data) {
      filters[key] = interaction.value.data;
    }
  }
  return filters;
}

/**
 * Extrai propriedades de estilo (configuradas pelo usuario no painel de propriedades do Looker).
 */
export function getStyle(data, key, defaultValue) {
  if (!data || !data.style || !data.style[key]) return defaultValue;
  const value = data.style[key].value;
  return value !== undefined && value !== null ? value : defaultValue;
}

/**
 * Helper: ordena por uma chave numerica decrescente.
 */
export function sortByDesc(rows, key) {
  return [...rows].sort((a, b) => (b[key] || 0) - (a[key] || 0));
}

/**
 * Helper: pega top N por uma metrica.
 */
export function topN(rows, key, n = 10) {
  return sortByDesc(rows, key).slice(0, n);
}

/**
 * Helper: agrupa linhas por uma dimensao e soma uma metrica.
 */
export function groupSum(rows, dimKey, metricKey) {
  const map = new Map();
  for (const row of rows) {
    const k = row[dimKey];
    map.set(k, (map.get(k) || 0) + (row[metricKey] || 0));
  }
  return [...map.entries()].map(([dim, val]) => ({ [dimKey]: dim, [metricKey]: val }));
}

/**
 * Helper: calcula delta % (mes atual vs mes anterior) numa serie temporal ordenada.
 */
export function computeDeltaPct(rows, metricKey) {
  if (rows.length < 2) return null;
  const last = rows[rows.length - 1][metricKey];
  const prev = rows[rows.length - 2][metricKey];
  if (!prev) return null;
  return ((last - prev) / prev) * 100;
}

/**
 * Helper: calcula media simples.
 */
export function avg(rows, metricKey) {
  if (rows.length === 0) return null;
  const sum = rows.reduce((acc, r) => acc + (r[metricKey] || 0), 0);
  return sum / rows.length;
}
