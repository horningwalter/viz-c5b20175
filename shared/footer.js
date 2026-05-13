/*
 * Footer polished (3 colunas):
 *   esquerda: meta operacional (ultima atualizacao, linhas processadas, latencia)
 *   centro:   fonte de dados (texto + versao)
 *   direita:  assinatura Triggo (logo)
 *
 * As props sao todas opcionais. O footer renderiza so as colunas que recebem dados.
 *
 * Uso:
 *   renderFooter(page, {
 *     atualizacao: '07/05/2026 · 06:14',
 *     linhas: 1482193,
 *     latencia: '2,3s',
 *     fonte: 'GOLD.METRICS',
 *     versao: 'v0.1.0',
 *   });
 */

import { LOGO_TRIGGO } from './assets.js';

export function renderFooter(parent, opts = {}) {
  const {
    atualizacao,
    linhas,
    latencia,
    fonte = 'GOLD.METRICS · Snowflake · GUIMA ConSeCo',
    versao = 'v0.1.0',
    logoUrl,
  } = opts;
  const url = logoUrl || LOGO_TRIGGO;

  const footer = document.createElement('div');
  footer.className = 'gz-footer';

  // Coluna 1: meta
  const meta = document.createElement('div');
  meta.className = 'gz-footer-meta';
  const metaParts = [];
  if (atualizacao) metaParts.push(`<span class="gz-footer-meta-item">Última atualização <strong>${atualizacao}</strong></span>`);
  if (linhas != null) metaParts.push(`<span class="gz-footer-meta-item">Linhas processadas <strong>${Number(linhas).toLocaleString('pt-BR')}</strong></span>`);
  if (latencia) metaParts.push(`<span class="gz-footer-meta-item">Latência média <strong>${latencia}</strong></span>`);
  meta.innerHTML = metaParts.join('');
  footer.appendChild(meta);

  // Coluna 2: fonte
  const source = document.createElement('div');
  source.className = 'gz-footer-source';
  source.innerHTML = `Fonte: <strong>${fonte}</strong>${versao ? `<span class="gz-footer-version">${versao}</span>` : ''}`;
  footer.appendChild(source);

  // Coluna 3: assinatura
  const triggo = document.createElement('div');
  triggo.className = 'gz-footer-triggo';
  triggo.innerHTML = `<span class="gz-by">Desenvolvido por</span><img src="${url}" alt="Triggo.ai" />`;
  footer.appendChild(triggo);

  parent.appendChild(footer);
  return footer;
}
