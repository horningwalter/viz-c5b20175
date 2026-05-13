/*
 * Mapping dos nomes tecnicos -> rotulos legiveis pelo gestor.
 *
 * Cobre dois universos:
 *   1. Features do modelo (aparecem em IMPORTANCIA_FEATURES_*).
 *   2. Dimensoes de agrupamento (usadas pelas matrizes de risco em
 *      PROPENSAO_FINAL_* - SEXO, DESC_ESTADO_CIVIL, CLASS_ENSINO, COD_CENTRO_CUSTO, REGIAO).
 *
 * Mapeia tanto o nome real do Snowflake (UPPER_SNAKE) quanto o id interno
 * do mock (p_*), para que o componente funcione nos dois ambientes.
 */

export const FEATURE_LABEL = {
  // --- Tempo na empresa ---
  TEMPO_EMPRESA_DIAS: 'Tempo de empresa',
  IDADE: 'Idade do colaborador',

  // --- Recencia das alteracoes ---
  ALT_CARGO_DIAS: 'Tempo desde a última troca de cargo',
  ALT_LOCAL_DIAS: 'Tempo desde a última troca de local',
  ALT_ESCALA_DIAS: 'Tempo desde a última troca de escala',
  ALT_POSTO_DIAS: 'Tempo desde a última troca de posto',
  ALT_FILIAL_DIAS: 'Tempo desde a última troca de filial',

  // --- Cadastrais (como feature) ---
  NOT_ADVERTENCIA: 'Histórico de advertência',
  DEPENDENTES_IRRF: 'Dependentes no IRRF',
  DEPENDENTES_SAL_FAMILIA: 'Dependentes para salário família',
  HORSEM_NUM: 'Carga horária semanal',
  'DESC_ESTADO_CIVIL_Solteiro(a)': 'Estado civil solteiro(a)',

  // --- Afastamentos ---
  TOTAL_AFAST_POR_DIREITO: 'Afastamentos por direito',
  TOTAL_AFAST_DECISAO_GESTAO: 'Afastamentos por decisão da gestão',
  TOTAL_AFAST_ATRASO_FALTA: 'Atrasos e faltas',
  TOTAL_AFAST_ATESTADO: 'Atestados médicos',
  TOTAL_AFAST_ACIDENTE_DOENCA: 'Afastamentos por acidente ou doença',
  TOTAL_AFAST_DISCIPLINAR: 'Afastamentos disciplinares',

  // --- Periodo de admissao ---
  PERIODO_ADMISSAO_Q2: 'Admitido no 2º trimestre',

  // --- Dimensoes de agrupamento (matrizes de risco) ---
  // Nomes reais do Snowflake
  SEXO: 'Sexo',
  DESC_ESTADO_CIVIL: 'Estado civil',
  CLASS_ENSINO: 'Escolaridade',
  COD_CENTRO_CUSTO: 'Centro de custo',
  REGIAO: 'Região',
  // Ids internos do mock (que apontam para os mesmos campos no Looker Studio)
  p_sexo: 'Sexo',
  p_estado_civil: 'Estado civil',
  p_escolaridade: 'Escolaridade',
  p_centro_custo: 'Centro de custo',
  p_regiao: 'Região',
};

export function featureLabel(name) {
  if (name == null) return '';
  return FEATURE_LABEL[name] || name;
}
