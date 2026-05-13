/*
 * Dicionario central de explicacoes ("como ler") por chart.
 *
 * Cada entrada e identificada por um chart_id (string livre, mas estavel para
 * que nao quebre quando atualizarmos visual). O conteudo segue 2 secoes:
 *
 *   - sobre: O que o grafico mede, em 1-2 frases.
 *   - como_ler: O que cada cor/elemento significa, em bullets.
 *
 * O componente InfoButton consome essas entradas via getChartInfo(id).
 * Se um id nao existir, o botao nao e renderizado (fail-silent).
 */

const INFO = {
  // ============================================================================
  // turnover_visao_geral
  // ============================================================================

  'turnover.kpi.taxa_mes_atual': {
    titulo: 'Taxa de Turnover · mês atual',
    sobre: 'Percentual de colaboradores que deixaram a operação no mês corrente, sobre o headcount médio do período.',
    como_ler: [
      'Valor grande: taxa do mês fechado.',
      'Pílula vermelha ▲: piorou vs mês anterior. Verde ▼: melhorou.',
      'Sparkline: evolução dos últimos 12 meses, com ponto pulsante no valor mais recente.',
    ],
  },

  'turnover.kpi.media_movel_12m': {
    titulo: 'Média móvel · últimos 12 meses',
    sobre: 'Média da taxa de turnover dos 12 meses mais recentes. Suaviza sazonalidade e mostra o nível estrutural da rotatividade.',
    como_ler: [
      'Valor grande: média dos últimos 12 meses.',
      'Sub-stats: mínimo, mediana e máximo observados no período.',
      'Min em verde (mês mais saudável) e máx em vermelho (mês mais crítico).',
    ],
  },

  'turnover.kpi.retencao_90d': {
    titulo: 'Retenção em 90 dias',
    sobre: 'De cada 100 admitidos há mais de 90 dias, quantos ainda estão na operação. Mede a qualidade do onboarding.',
    como_ler: [
      'Valor grande: percentual atual.',
      'Sub-stats: mínimo, mediana e máximo dos últimos 12 meses.',
      'Aqui maior é melhor (sub-stats invertem: mín em vermelho, máx em verde).',
    ],
  },

  'turnover.kpi.tempo_reposicao': {
    titulo: 'Tempo médio de reposição',
    sobre: 'Quantos dias a operação leva, em média, entre uma saída e a próxima admissão na mesma posição.',
    como_ler: [
      'Valor grande: dias médios do mês atual.',
      'Sub-stats: mínimo, mediana e máximo dos últimos 12 meses.',
      'Aqui maior é pior (mais dias sem cobertura).',
    ],
  },

  'turnover.chart.evolucao_mensal': {
    titulo: 'Evolução mensal da rotatividade',
    sobre: 'Taxa de turnover mês a mês ao longo dos últimos 24 meses.',
    como_ler: [
      'Linha vermelha: taxa observada por mês.',
      'Stats embaixo: média, mínimo, máximo e volatilidade (desvio padrão).',
    ],
  },

  'turnover.chart.top_filiais': {
    titulo: 'Filiais com maior rotatividade',
    sobre: 'Top 10 filiais ranqueadas pela taxa de turnover do mês atual. A cor da barra indica a direção da variação vs mês anterior.',
    como_ler: [
      'Posição: ordem pelo valor da taxa atual (maior em cima).',
      'Cor da barra:',
      '  vermelha: subiu ≥ 1,0 p.p. vs mês anterior (piorou muito)',
      '  laranja: subiu entre 0,3 e 1,0 p.p. (piorou um pouco)',
      '  verde: desceu ou subiu menos de 0,3 p.p. (estável ou melhorou)',
      'Pílula ▲/▼: variação em pontos percentuais vs mês anterior.',
    ],
  },

  'turnover.chart.retencao_90d_funil': {
    titulo: 'Retenção nos primeiros 90 dias',
    sobre: 'Funil que mostra a degradação do cohort de admitidos ao longo dos primeiros 3 meses de casa.',
    como_ler: [
      'Cada barra é um marco temporal (admitidos, 30d, 60d, 90d).',
      'Pílula vermelha entre etapas: quantos pontos percentuais foram perdidos naquele intervalo.',
      'Quanto maior a barra, melhor: significa que mais gente segue ativa.',
    ],
  },

  'turnover.chart.retencao_pos_90d_funil': {
    titulo: 'Retenção entre 90 e 180 dias',
    sobre: 'Funil complementar: dos que passaram dos 90 dias, quantos seguem ativos aos 120, 150 e 180 dias.',
    como_ler: [
      'Base 100%: quem chegou ao 90º dia (saída do funil de onboarding).',
      'Cada etapa seguinte: percentual ainda ativo no marco.',
      'Pílula vermelha: perda em pontos percentuais entre cada par de etapas.',
    ],
  },

  // ============================================================================
  // turnover_diagnostico
  // ============================================================================

  'turnover.chart.por_turno': {
    titulo: 'Rotatividade por turno de trabalho',
    sobre: 'Compara a taxa de turnover entre os turnos (manhã, tarde, noite), no trimestre atual versus o trimestre anterior.',
    como_ler: [
      'Para cada turno, duas barras: cinza = trimestre anterior, colorida = trimestre atual.',
      'Cor da barra atual:',
      '  verde: estável ou melhorou',
      '  laranja: piorou (entre 0 e 1 p.p.)',
      '  vermelha: piorou muito (≥ 1 p.p.)',
      'Pílula à direita: variação em pontos percentuais vs trimestre anterior.',
    ],
  },

  'turnover.chart.tempo_casa_desligados': {
    titulo: 'Tempo de casa dos desligados',
    sobre: 'Em qual fase da carreira o colaborador deixou a operação. Separa onboarding (até 3 meses) de pós-onboarding (4 meses a >3 anos).',
    como_ler: [
      'Dois stacks separados: cada um soma 100% das saídas naquele recorte.',
      'Onboarding (0 a 3 meses): mês 1, mês 2, mês 3.',
      'Pós-onboarding (4m em diante): 4-6m, 7-12m, 1-2a, 2-3a, >3a.',
      'Total absoluto e % no total geral aparecem no canto direito de cada stack.',
      'Tons mais escuros = mais tempo de casa.',
    ],
  },

  'turnover.chart.saidas_por_tempo_casa': {
    titulo: 'Saídas por tempo de casa ao longo dos meses',
    sobre: 'Composição mensal das saídas em três faixas de tempo de casa. As três linhas sempre somam 100% por mês.',
    como_ler: [
      '≤ 90 dias: saídas precoces (problema de onboarding ou recrutamento)',
      '91 dias a 1 ano: saídas durante adaptação (clima, gestão direta)',
      '> 1 ano: saídas de pessoal estabelecido (ciclo natural, oportunidade externa)',
      'Tons mais escuros indicam maior tempo de casa.',
      'Quando uma linha sobe, outra desce: é redistribuição relativa, não volume absoluto.',
    ],
  },

  'turnover.chart.por_tipo_servico': {
    titulo: 'Rotatividade por tipo de serviço',
    sobre: 'Compara a taxa de turnover entre as categorias operacionais (limpeza, engenharia, manutenção, backoffice, etc).',
    como_ler: [
      'Ranqueado da maior taxa para a menor.',
      'Taxa acumulada nos últimos 12 meses para cada categoria.',
      'Barras em verde categórico: cor uniforme, sem alarme. Comparação puramente entre tipos.',
    ],
  },

  'turnover.chart.cargos': {
    titulo: 'Cargos com maior rotatividade',
    sobre: 'Top 10 cargos ranqueados pela taxa do mês anterior, comparada à média dos últimos 6 meses.',
    como_ler: [
      'Para cada cargo, duas barras: cinza = média 6m, colorida = mês anterior.',
      'Cor da barra do mês anterior reflete a variação:',
      '  verde: estável ou melhorou vs média 6m',
      '  laranja: piorou (entre 0 e 1 p.p.)',
      '  vermelha: piorou muito (≥ 1 p.p.)',
      'Pílula à direita: variação em p.p. vs média 6m.',
    ],
  },

  'turnover.chart.motivos_saida': {
    titulo: 'Motivos de saída',
    sobre: 'Distribuição dos desligamentos por causa registrada no sistema (pedido do empregado, sem justa causa, aposentadoria, etc).',
    como_ler: [
      'Donut com cada fatia representando uma causa.',
      'Total absoluto de saídas no centro.',
      'Legenda lista cada causa com seu percentual.',
      'Tons verdes ordenados, sem julgamento de bom/ruim. É uma distribuição categórica.',
    ],
  },

  'turnover.chart.reposicoes_por_filial': {
    titulo: 'Reposições por filial',
    sobre: 'Tabela com volume de admissões que substituíram saídas em cada filial, junto com o tempo médio dessas reposições.',
    como_ler: [
      'Coluna "Reposições no período": quantidade de admissões classificadas como reposição (mesma filial + mesma família de função, em até 90 dias após uma saída).',
      'Coluna "Tempo médio (dias)": dias entre a saída e a admissão de reposição.',
      'Ordenado pela qtd de reposições (filiais com maior carga operacional em cima).',
      'Limite de 20 filiais.',
    ],
  },

  'turnover.chart.tempo_reposicao_global': {
    titulo: 'Tempo para repor uma vaga',
    sobre: 'Distribuição global do tempo de reposição (dias entre uma saída e a admissão na mesma posição), com a mediana atual.',
    como_ler: [
      'Cada barra é uma faixa de dias até a reposição.',
      'Mediana exibida no topo do card: ponto onde metade das reposições aconteceram em até X dias.',
      'Pílula vermelha "Acima de 30d": indica gap operacional se a mediana ultrapassa esse limite.',
    ],
  },

  // ============================================================================
  // turnover_ml / absenteismo_ml (textos compartilhados, parafraseados do doc
  // do cientista "Instruções sobre o Dashboard.docx")
  // ============================================================================

  'ml.histograma.turnover': {
    titulo: 'Distribuição de propensão à saída',
    sobre: 'Mostra como os colaboradores se distribuem ao longo da escala de probabilidade de turnover gerada pelo modelo. Permite enxergar o comportamento geral do problema antes de descer ao detalhe.',
    como_ler: [
      'Cada barra é uma faixa de probabilidade (ex: 30%–40%) e a altura é a quantidade de colaboradores naquela faixa.',
      'Concentração à direita indica que o modelo identificou muitos colaboradores com alta chance de sair.',
    ],
  },

  'ml.histograma.absenteismo': {
    titulo: 'Distribuição de propensão ao absenteísmo',
    sobre: 'Mostra como os colaboradores se distribuem ao longo da escala de probabilidade de absenteísmo gerada pelo modelo. Permite enxergar o comportamento geral do problema antes de descer ao detalhe.',
    como_ler: [
      'Cada barra é uma faixa de probabilidade (ex: 30%–40%) e a altura é a quantidade de colaboradores naquela faixa.',
      'Concentração à direita indica que o modelo identificou muitos colaboradores com alta chance de se afastar.',
    ],
  },

  'ml.importancia.turnover': {
    titulo: 'Variáveis que mais influenciam a propensão',
    sobre: 'Mostra o peso de cada característica do colaborador na decisão do modelo. As variáveis no topo são as que mais explicam o risco de turnover.',
    como_ler: [
      'Barra maior = mais peso na predição.',
      'Cor verde (Favorável): aumenta o risco quando a variável cresce.',
      'Cor vermelha (Desfavorável): protege contra o risco quando a variável cresce.',
      'Clique no ícone (i) ao lado de cada variável para ler a interpretação completa.',
    ],
  },

  'ml.importancia.absenteismo': {
    titulo: 'Variáveis que mais influenciam a propensão',
    sobre: 'Mostra o peso de cada característica do colaborador na decisão do modelo. As variáveis no topo são as que mais explicam o risco de absenteísmo.',
    como_ler: [
      'Barra maior = mais peso na predição.',
      'Cor verde (Favorável): aumenta o risco quando a variável cresce.',
      'Cor vermelha (Desfavorável): protege contra o risco quando a variável cresce.',
      'Clique no ícone (i) ao lado de cada variável para ler a interpretação completa.',
    ],
  },

  'ml.matriz.cadastrais.turnover': {
    titulo: 'Risco de turnover por perfil cadastral',
    sobre: 'Cruza características pessoais do colaborador (sexo, estado civil, escolaridade) com o nível de risco previsto pelo modelo.',
    como_ler: [
      'Cada linha é um perfil cadastral; cada coluna é um nível de risco.',
      'A cor da célula é a cor canônica do nível (verde, laranja, vermelho) com saturação proporcional à quantidade de colaboradores DENTRO daquela coluna.',
      'Vermelho saturado em "Muito Alta" = perfil com forte concentração de risco máximo.',
    ],
  },

  'ml.matriz.cadastrais.absenteismo': {
    titulo: 'Risco de absenteísmo por perfil cadastral',
    sobre: 'Cruza características pessoais do colaborador (sexo, estado civil, escolaridade) com o nível de risco previsto pelo modelo.',
    como_ler: [
      'Cada linha é um perfil cadastral; cada coluna é um nível de risco.',
      'A cor da célula é a cor canônica do nível (verde, laranja, vermelho) com saturação proporcional à quantidade de colaboradores DENTRO daquela coluna.',
      'Vermelho saturado em "Muito Alta" = perfil com forte concentração de risco máximo.',
    ],
  },

  'ml.matriz.regiao.turnover': {
    titulo: 'Risco de turnover por região',
    sobre: 'Distribui os colaboradores por região geográfica e nível de risco previsto pelo modelo.',
    como_ler: [
      'Cada linha é uma região; cada coluna é um nível de risco.',
      'A cor da célula é a cor canônica do nível (verde, laranja, vermelho) com saturação proporcional à quantidade de colaboradores naquela coluna.',
      'Regiões com vermelho saturado em "Muito Alta" concentram risco operacional.',
    ],
  },

  'ml.matriz.regiao.absenteismo': {
    titulo: 'Risco de absenteísmo por região',
    sobre: 'Distribui os colaboradores por região geográfica e nível de risco previsto pelo modelo.',
    como_ler: [
      'Cada linha é uma região; cada coluna é um nível de risco.',
      'A cor da célula é a cor canônica do nível (verde, laranja, vermelho) com saturação proporcional à quantidade de colaboradores naquela coluna.',
      'Regiões com vermelho saturado em "Muito Alta" concentram risco operacional.',
    ],
  },

  'ml.tabela.centros_custo.turnover': {
    titulo: 'Risco de turnover por centro de custo',
    sobre: 'Distribui os colaboradores por centro de custo e nível de risco previsto pelo modelo. Como há aproximadamente 3.000 centros na Guima, a tabela mostra até 100 linhas ordenadas pela coluna escolhida.',
    como_ler: [
      'Ordenação padrão é por "Muito Alta" em ordem decrescente: centros com mais colaboradores em risco máximo no topo.',
      'Clique em qualquer cabeçalho para reordenar.',
      'Use a busca no canto superior direito para encontrar um centro pelo código.',
      'A coluna Total agrega todos os colaboradores escorados naquele centro.',
    ],
  },

  'ml.tabela.centros_custo.absenteismo': {
    titulo: 'Risco de absenteísmo por centro de custo',
    sobre: 'Distribui os colaboradores por centro de custo e nível de risco previsto pelo modelo. Como há aproximadamente 3.000 centros na Guima, a tabela mostra até 100 linhas ordenadas pela coluna escolhida.',
    como_ler: [
      'Ordenação padrão é por "Muito Alta" em ordem decrescente: centros com mais colaboradores em risco máximo no topo.',
      'Clique em qualquer cabeçalho para reordenar.',
      'Use a busca no canto superior direito para encontrar um centro pelo código.',
      'A coluna Total agrega todos os colaboradores escorados naquele centro.',
    ],
  },

  // ============================================================================
  // absenteismo_visao_geral
  // ============================================================================

  'absenteismo.kpi.taxa_mes_atual': {
    titulo: 'Taxa de Absenteísmo · mês atual',
    sobre: 'Percentual de dias úteis perdidos por afastamento no mês corrente, calculado em dias (taxa proxy).',
    como_ler: [
      'Valor grande: taxa do mês fechado.',
      'Pílula vermelha ▲: piorou vs mês anterior. Verde ▼: melhorou.',
      'Sparkline: evolução dos últimos 12 meses.',
      'Sub-stats: mín / mediana / máx observados nos últimos 12 meses.',
    ],
  },

  'absenteismo.kpi.qtd_afastamentos': {
    titulo: 'Quantidade de afastamentos · mês',
    sobre: 'Total de episódios de afastamento registrados no mês corrente (cada colaborador pode ter mais de um).',
    como_ler: [
      'Valor grande: volume absoluto do mês.',
      'Sparkline: histórico mensal dos últimos 12 meses.',
      'Sub-stats: mín / mediana / máx mensais nos últimos 12 meses.',
    ],
  },

  'absenteismo.kpi.pct_efetivo': {
    titulo: '% do efetivo que se afastou',
    sobre: 'Percentual do headcount ativo que teve pelo menos um afastamento no mês.',
    como_ler: [
      'Valor grande: percentual atual.',
      'Sparkline: evolução do percentual nos últimos 12 meses.',
      'Sub-stats: mín / mediana / máx mensais nos últimos 12 meses.',
    ],
  },

  'absenteismo.kpi.duracao_media': {
    titulo: 'Duração média do afastamento',
    sobre: 'Quantos dias dura, em média, cada episódio de afastamento iniciado no mês.',
    como_ler: [
      'Valor grande: dias médios do mês atual.',
      'Sparkline: evolução nos últimos 12 meses.',
      'Sub-stats: mín / mediana / máx mensais nos últimos 12 meses.',
    ],
  },

  'absenteismo.chart.evolucao_mensal': {
    titulo: 'Evolução mensal do absenteísmo',
    sobre: 'Taxa proxy de absenteísmo mês a mês ao longo dos últimos 24 meses.',
    como_ler: [
      'Linha vermelha: taxa observada por mês.',
      'Stats abaixo: média, mínimo, máximo e volatilidade (desvio padrão) do período.',
      'Use as pílulas 24M / 12M / YTD para mudar a janela de tempo.',
    ],
  },

  'absenteismo.chart.filiais_criticas': {
    titulo: 'Filiais com mais ausências',
    sobre: 'Top 10 filiais ranqueadas pela taxa de absenteísmo na última quinzena.',
    como_ler: [
      'Posição: ordem pela taxa atual (maior em cima).',
      'Cor da barra:',
      '  vermelha: taxa crítica (≥ badAt)',
      '  laranja: alerta',
      '  verde: filial que melhorou em relação ao período anterior',
      'Pílula ▲/▼: variação em pontos percentuais vs período anterior.',
    ],
  },

  'absenteismo.chart.categorias': {
    titulo: 'Tipos de afastamento',
    sobre: 'Distribuição dos afastamentos por categoria (doença, falta, licença, acidente, etc).',
    como_ler: [
      'Cada fatia da rosca é uma categoria.',
      'Tamanho da fatia: proporção da categoria no total de afastamentos do mês.',
      'Hover na fatia mostra o valor absoluto e o percentual.',
    ],
  },

  'absenteismo.chart.dia_mes': {
    titulo: 'Ausências por dia do mês',
    sobre: 'Quantos afastamentos foram registrados em cada dia (1 a 31) do mês anterior. Ajuda a identificar padrões como concentração no início do mês ou na virada.',
    como_ler: [
      'Cada barra é um dia do mês.',
      'Altura da barra: volume de afastamentos registrados naquele dia.',
      'Picos no início do mês podem indicar efeito "primeira segunda-feira"; picos no fim podem refletir extensão de períodos de descanso.',
    ],
  },

  // ============================================================================
  // absenteismo_diagnostico
  // ============================================================================

  'absenteismo.chart.dia_semana': {
    titulo: 'Ausências por dia da semana',
    sobre: 'Heatmap que cruza o dia da semana com o mês para identificar em quais dias os afastamentos se concentram.',
    como_ler: [
      'Linhas: dia da semana (segunda a sexta).',
      'Colunas: meses recentes.',
      'Cor mais forte = mais afastamentos naquela combinação dia × mês.',
      'Faixas horizontais escuras revelam padrão semanal (ex: muita falta na segunda).',
    ],
  },

  'absenteismo.chart.duracao': {
    titulo: 'Duração dos afastamentos',
    sobre: 'Distribuição dos afastamentos em faixas de duração (ex: 1 dia, 2-5 dias, 6-15 dias) nos últimos 6 meses.',
    como_ler: [
      'Cada barra é uma faixa de duração.',
      'Comprimento da barra: quantos afastamentos caíram naquela faixa.',
      'Predominância em faixas curtas sugere mais falta pontual; faixas longas sugerem doença/licença.',
    ],
  },

  'absenteismo.chart.categoria_mes': {
    titulo: 'Tipos de afastamento ao longo dos meses',
    sobre: 'Heatmap cruzando categoria do afastamento (doença, falta, licença, etc) com mês para mostrar a evolução de cada tipo.',
    como_ler: [
      'Linhas: categorias do afastamento (vêm dinâmicas do dado).',
      'Colunas: meses recentes.',
      'Cor mais forte = maior volume naquele tipo no mês.',
      'Útil para identificar surtos sazonais de uma categoria específica.',
    ],
  },

  'absenteismo.chart.filial_mes': {
    titulo: 'Absenteísmo por filial mês a mês',
    sobre: 'Heatmap cruzando filial com mês para identificar concentração geográfica do absenteísmo e mudança ao longo do tempo.',
    como_ler: [
      'Linhas: filial.',
      'Colunas: meses recentes.',
      'Cor mais forte = maior taxa proxy de absenteísmo na filial naquele mês.',
      'Linhas que escurecem para a direita: filiais com tendência piorando.',
    ],
  },

  // ============================================================================
  // absenteismo_drilldown
  // ============================================================================

  'absenteismo.tabela.detalhamento': {
    titulo: 'Detalhamento por afastamento',
    sobre: 'Tabela completa de afastamentos registrados nos últimos 90 dias, com filtro de busca e ordenação por qualquer coluna.',
    como_ler: [
      'Cada linha é um afastamento (matrícula, nome, filial, cargo, datas, duração, categoria, CID, observação).',
      'Use a busca no canto superior direito para encontrar por nome ou matrícula.',
      'Clique no cabeçalho de qualquer coluna para reordenar.',
      'Ordenação padrão: data de afastamento decrescente (mais recentes em cima).',
    ],
  },
};

/**
 * Recupera a entrada de info de um chart pelo id.
 * Retorna null se nao existe (uso comum: skip silencioso do botao).
 */
export function getChartInfo(id) {
  if (!id) return null;
  return INFO[id] || null;
}
