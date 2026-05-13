/*
 * Tokens de design GUIMA em JS, espelham theme.css.
 * Usado por componentes que precisam das cores em runtime (D3 scales, ECharts, gradientes inline).
 */

export const COLORS = {
  // Paleta GUIMA
  guima:    '#5CB637',
  guimaD:   '#2E6E1C',
  guimaL:   '#A3D68A',
  guimaBg: '#EAF6E3',
  forest:   '#1F4D2B',
  moss:     '#7AAB52',
  sage:     '#B8CFA0',
  mist:     '#E8F1DD',

  // Semanticos
  warn:     '#E2761B',
  warnBg:   '#FDF1E3',
  bad:      '#D23A3A',
  badBg:    '#FBE6E6',
  ok:       '#1E8A4A',
  okBg:     '#E7F5EC',
  gold:     '#D4A017',
  goldBg:   '#FFFBEB',
  goldD:    '#A87C0C',

  // Neutros
  ink:      '#0E1A26',
  ink2:     '#33485A',
  ink3:     '#6C7E90',
  line:     '#DDE6EE',
  line2:    '#EEF3F8',
  bg:       '#F5F8FB',
  card:     '#FFFFFF',
};

/**
 * Paleta categorica ordenada para series com 1-7 categorias.
 * Comeca em verdes GUIMA, depois entra nos semanticos (laranja, vermelho, dourado, cinza).
 * NUNCA inclui azul Triggo.
 */
// Paleta categorica apenas em tons GUIMA + cinza neutro.
// Ordenada para dar contraste entre fatias adjacentes (alterna escuro/claro).
export const CATEGORICAL = [
  COLORS.guima,    // #5CB637 verde GUIMA medio
  COLORS.forest,   // #1F4D2B verde escuro profundo
  COLORS.guimaL,   // #A3D68A verde claro
  COLORS.guimaD,   // #2E6E1C verde escuro
  COLORS.sage,     // #B8CFA0 verde acinzentado claro
  COLORS.moss,     // #7AAB52 verde acinzentado medio
  COLORS.ink3,     // #6C7E90 cinza-azulado (>= 7a categoria, neutro)
];

/**
 * Paleta sequencial verde GUIMA (claro -> escuro). Uso geral / metricas neutras
 * ou onde "maior valor = melhor".
 */
export const SEQUENTIAL = [
  COLORS.mist,
  COLORS.guimaBg,
  COLORS.sage,
  COLORS.guimaL,
  COLORS.moss,
  COLORS.guima,
  COLORS.guimaD,
  COLORS.forest,
];

/**
 * Paleta sequencial laranja-vermelho (claro -> escuro). Uso para metricas onde
 * "maior valor = pior" (turnover, absenteismo, riscos), em heatmaps e escalas
 * de calor que precisam comunicar gravidade.
 */
export const SEQUENTIAL_NEGATIVE = [
  '#FDF1E3',
  '#FBE6CC',
  '#F5C58F',
  '#F0A45C',
  '#E2761B',
  '#D23A3A',
  '#A82828',
  '#7A1C1C',
];

/**
 * Retorna a paleta sequencial apropriada conforme polaridade.
 */
export function sequentialForPolarity(polarity = 'higherIsBetter') {
  return polarity === 'higherIsBad' ? SEQUENTIAL_NEGATIVE : SEQUENTIAL;
}

/**
 * Paleta de status (3 niveis).
 */
export const STATUS = {
  estavel:  { bg: COLORS.okBg,   fg: COLORS.ok },
  atencao:  { bg: COLORS.warnBg, fg: COLORS.warn },
  instavel: { bg: COLORS.badBg,  fg: COLORS.bad },
};

/**
 * Gradiente linear horizontal padrao GUIMA (claro -> escuro).
 * Para usar em SVG <linearGradient> ou CSS background.
 */
export function gradientGuima(orientation = 'horizontal') {
  const dir = orientation === 'vertical' ? 'to top' : '90deg';
  return `linear-gradient(${dir}, ${COLORS.guimaL}, ${COLORS.guima})`;
}

export function gradientGuimaDeep(orientation = 'horizontal') {
  const dir = orientation === 'vertical' ? 'to top' : '90deg';
  return `linear-gradient(${dir}, ${COLORS.guima}, ${COLORS.guimaD})`;
}

export function gradientWarn(orientation = 'horizontal') {
  const dir = orientation === 'vertical' ? 'to top' : '90deg';
  return `linear-gradient(${dir}, #F5B876, ${COLORS.warn})`;
}

export function gradientBad(orientation = 'horizontal') {
  const dir = orientation === 'vertical' ? 'to top' : '90deg';
  return `linear-gradient(${dir}, #E88080, ${COLORS.bad})`;
}

/**
 * Gradiente para metricas onde "quanto maior, pior" (turnover, absenteismo, riscos).
 * Sai do laranja claro para o vermelho profundo. Sinaliza visualmente que a metrica
 * cresce em direcao ao problema, nao a saude.
 */
export function gradientNegative(orientation = 'horizontal') {
  const dir = orientation === 'vertical' ? 'to top' : '90deg';
  return `linear-gradient(${dir}, #F5B876, ${COLORS.bad})`;
}

/**
 * Polaridade da metrica:
 *   'higherIsBetter' (default): aumento e bom (retencao, efetividade, headcount).
 *                              Verde GUIMA, delta positivo = OK.
 *   'higherIsBad': aumento e ruim (turnover, absenteismo, dias parados, risco).
 *                  Vermelho/laranja, delta positivo = BAD, delta negativo = OK.
 */
export function polarityColors(polarity = 'higherIsBetter') {
  if (polarity === 'higherIsBad') {
    return {
      main: COLORS.bad,
      mainSoft: '#E88080',
      bg: COLORS.badBg,
      gradient: gradientNegative,
      gradientStr: gradientNegative(),
      // Para sparkline: queda e boa, alta e ruim
      deltaGoodWhenNegative: true,
    };
  }
  return {
    main: COLORS.guima,
    mainSoft: COLORS.guimaL,
    bg: COLORS.guimaBg,
    gradient: gradientGuima,
    gradientStr: gradientGuima(),
    deltaGoodWhenNegative: false,
  };
}

/**
 * Tipografia.
 */
export const FONTS = {
  sans: "'Inter', 'Segoe UI', system-ui, Helvetica, Arial, sans-serif",
  mono: "'JetBrains Mono', 'SF Mono', 'Consolas', monospace",
};

/**
 * Animacao canonica.
 */
export const MOTION = {
  ease: 'cubic-bezier(.2,.8,.2,1)',
  duration: 1200,
  durationFast: 320,
};

/**
 * Tema ECharts pre-configurado com tokens GUIMA.
 * Uso: echarts.registerTheme('guima', echartsTheme); echarts.init(el, 'guima');
 */
export const echartsTheme = {
  color: CATEGORICAL,
  backgroundColor: 'transparent',
  textStyle: {
    fontFamily: FONTS.sans,
    color: COLORS.ink2,
  },
  title: {
    textStyle: { color: COLORS.ink, fontWeight: 700 },
    subtextStyle: { color: COLORS.ink3 },
  },
  line: {
    itemStyle: { borderWidth: 2 },
    lineStyle: { width: 2.5 },
    symbolSize: 6,
    smooth: true,
  },
  bar: {
    itemStyle: { borderRadius: [4, 4, 0, 0] },
  },
  pie: {
    itemStyle: { borderColor: COLORS.card, borderWidth: 2 },
  },
  categoryAxis: {
    axisLine:  { show: false },
    axisTick:  { show: false },
    axisLabel: { color: COLORS.ink3, fontSize: 11 },
    splitLine: { show: false },
  },
  valueAxis: {
    axisLine:  { show: false },
    axisTick:  { show: false },
    axisLabel: { color: COLORS.ink3, fontSize: 11 },
    splitLine: { lineStyle: { color: COLORS.line2, type: 'dashed' } },
  },
  legend: {
    textStyle: { color: COLORS.ink2, fontSize: 12 },
    itemGap: 16,
    icon: 'circle',
  },
  tooltip: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.line,
    borderWidth: 1,
    textStyle: { color: COLORS.ink, fontSize: 13, fontFamily: FONTS.sans },
    extraCssText: `box-shadow: ${0} 10px 30px rgba(14,26,38,.12); border-radius: 12px; padding: 12px 14px;`,
  },
};

/**
 * Helper: classifica um valor numerico em status (estavel/atencao/instavel).
 * Limites parametrizaveis por chamada.
 */
export function classifyStatus(value, { warnAt = 5, badAt = 8 } = {}) {
  if (value >= badAt) return 'instavel';
  if (value >= warnAt) return 'atencao';
  return 'estavel';
}

/**
 * Helper: formatar percentual brasileiro.
 */
export function fmtPct(value, digits = 1) {
  if (value == null || isNaN(value)) return '-';
  return value.toFixed(digits).replace('.', ',') + '%';
}

/**
 * Helper: formatar inteiro com separador de milhares brasileiro.
 */
export function fmtInt(value) {
  if (value == null || isNaN(value)) return '-';
  return Math.round(value).toLocaleString('pt-BR');
}

/**
 * Helper: formatar mes/ano a partir de YYYYMM.
 */
export function fmtAnoMes(yyyymm) {
  const s = String(yyyymm);
  if (s.length !== 6) return s;
  const meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const ano = s.substring(0, 4);
  const mes = parseInt(s.substring(4, 6), 10) - 1;
  return `${meses[mes]}/${ano.substring(2)}`;
}
