/* js/db/seed-rede.js — rede, escolas, períodos, etapas/séries, indicadores agregados, contas, movimentações,
   planos de ação, pendências, Academy na rede (agregados) e configuração da demonstração (PLANO §5.1, §5.2; MD §3.1, §3.6, §3.8).
   Tudo à mão, exceto indicadores_escola_mensal (gerado em torno do valor do período).
   Somas conferidas por db/verificar.js: 8 · 3.420 · 142 · 186 · 2.860 · 2.031 · 640 · 286 · 4.820. */
(function (BFCO) {
  'use strict';
  BFCO.db.seeds = BFCO.db.seeds || [];
  BFCO.db.seeds.push(function (t, ctx) {
    var add = ctx.add, rnd = ctx.rnd, D = ctx.datas;

    /* ---- Rede e ano letivo ---- */
    add('anos_letivos', { id: 'al-2026', ano: 2026, inicio: '2026-02-02', fim: '2026-12-18', situacao: 'em_andamento' });
    D.BIMESTRES.forEach(function (b) {
      var sit = b.fim < D.HOJE ? 'fechado' : (b.inicio <= D.HOJE ? 'em_andamento' : 'futuro');
      add('periodos', { id: b.id, ano_letivo_id: 'al-2026', nome: b.nome, ordem: b.ordem, inicio: b.inicio, fim: b.fim, situacao: sit });
    });
    add('rede', { id: 'rede-exemplo', nome: 'Rede Municipal Exemplo', sigla: 'Rede Exemplo', municipio_ficticio: 'Município Exemplo', ano_letivo_atual_id: 'al-2026' });

    /* ---- Etapas e séries ---- */
    [['ei', 'Educação Infantil'], ['ef_ai', 'Ensino Fundamental · anos iniciais'], ['ef_af', 'Ensino Fundamental · anos finais'], ['em', 'Ensino Médio']]
      .forEach(function (e) { add('etapas', { id: e[0], nome: e[1] }); });
    for (var s = 1; s <= 9; s++) {
      add('series', { id: s + 'ano', etapa_id: s <= 5 ? 'ef_ai' : 'ef_af', nome: s + 'º ano', ordem: s, idade_referencia: 5 + s });
    }
    [['em1', '1ª série EM', 10, 15], ['em2', '2ª série EM', 11, 16], ['em3', '3ª série EM', 12, 17]]
      .forEach(function (e) { add('series', { id: e[0], etapa_id: 'em', nome: e[1], ordem: e[2], idade_referencia: e[3] }); });

    /* ---- Profissionais da rede e direções (lotados aqui; docentes da Horizonte em seed-escola) ---- */
    add('profissionais', { id: 'prof-rede-01', nome: 'Gestão da rede 01', funcao: 'gestao_rede', carga_horaria: 40, vinculo: 'efetivo' });
    add('profissionais', { id: 'prof-nutri-01', nome: 'Nutricionista 01', funcao: 'nutricao', carga_horaria: 40, vinculo: 'efetivo' });

    /* ---- Escolas (PLANO §5.2) ---- */
    var escolas = [
      // id, nome curto, etapas, turnos, estudantes, turmas, prof, capacidade, freq, salas, zona, diarios_em_dia
      // "salas" conta salas e espaços (aula, laboratório, biblioteca, quadra, refeitório, sala de recursos). Na Horizonte o
      // número bate com a tabela salas: 9 de aula + 4 espaços (seed-escola.js) + a sala de recursos (seed-inclusao-escola.js) = 14.
      ['hz', 'Horizonte', ['ef_ai', 'ef_af'], ['manha', 'tarde'], 428, 18, 24, 480, 94.8, 14, 'urbana', 91.7],
      ['cm', 'Caminhos', ['ef_ai'], ['manha', 'tarde'], 512, 21, 27, 560, 93.9, 12, 'urbana', 88.4],
      ['ip', 'Ipê', ['ef_af'], ['manha', 'tarde'], 466, 19, 26, 500, 95.6, 11, 'urbana', 95.2],
      ['au', 'Aurora', ['ei', 'ef_ai'], ['manha', 'tarde'], 318, 14, 18, 360, 92.7, 9, 'urbana', 86.9],
      ['jt', 'Jatobá', ['ef_ai', 'ef_af'], ['manha', 'tarde'], 604, 25, 32, 640, 94.1, 15, 'urbana', 90.3],
      ['pv', 'Primavera', ['ef_ai'], ['manha'], 236, 10, 13, 280, 96.2, 10, 'urbana', 97.1],
      ['nc', 'Nascente', ['ef_ai'], ['manha'], 148, 7, 9, 180, 91.8, 7, 'rural', 84.6],
      ['mr', 'Mirante', ['ef_af', 'em'], ['manha', 'tarde', 'noite'], 708, 28, 37, 760, 93.4, 16, 'urbana', 89.8]
    ];
    escolas.forEach(function (e, i) {
      var dirId = 'prof-dir-' + ctx.pad(i + 1, 2);
      add('profissionais', { id: dirId, nome: 'Direção ' + ctx.pad(i + 1, 2), funcao: 'direcao', carga_horaria: 40, vinculo: 'efetivo' });
      add('lotacoes', { id: 'lot-dir-' + ctx.pad(i + 1, 2), profissional_id: dirId, escola_id: e[0], funcao: 'direcao', inicio: '2025-02-03' });
      add('escolas', {
        id: e[0], rede_id: 'rede-exemplo', nome: 'Escola Municipal ' + e[1] + (e[0] === 'nc' ? ' (rural)' : ''), nome_curto: 'E. M. ' + e[1],
        etapas: e[2], turnos: e[3], salas: e[9], capacidade: e[7], responsavel_id: dirId, situacao: 'ativa', zona: e[10]
      });
      add('indicadores_escola', { escola_id: e[0], estudantes: e[4], turmas: e[5], professores: e[6], capacidade: e[7], frequencia_periodo: e[8], diarios_em_dia_pct: e[11] });
    });
    add('lotacoes', { id: 'lot-rede-01', profissional_id: 'prof-rede-01', escola_id: 'hz', funcao: 'gestao_rede', inicio: '2024-02-05' });
    add('lotacoes', { id: 'lot-nutri-01', profissional_id: 'prof-nutri-01', escola_id: 'hz', funcao: 'nutricao', inicio: '2024-02-05' });

    /* ---- Estudantes por etapa e turno (somas por escola = indicadores_escola.estudantes) ---- */
    var epe = [
      ['hz', 'ef_ai', 'manha', 117], ['hz', 'ef_ai', 'tarde', 112], ['hz', 'ef_af', 'manha', 101], ['hz', 'ef_af', 'tarde', 98],
      ['cm', 'ef_ai', 'manha', 262], ['cm', 'ef_ai', 'tarde', 250],
      ['ip', 'ef_af', 'manha', 240], ['ip', 'ef_af', 'tarde', 226],
      ['au', 'ei', 'manha', 60], ['au', 'ei', 'tarde', 54], ['au', 'ef_ai', 'manha', 106], ['au', 'ef_ai', 'tarde', 98],
      ['jt', 'ef_ai', 'manha', 168], ['jt', 'ef_ai', 'tarde', 150], ['jt', 'ef_af', 'manha', 148], ['jt', 'ef_af', 'tarde', 138],
      ['pv', 'ef_ai', 'manha', 236],
      ['nc', 'ef_ai', 'manha', 148],
      ['mr', 'ef_af', 'manha', 190], ['mr', 'ef_af', 'tarde', 178], ['mr', 'em', 'manha', 152], ['mr', 'em', 'tarde', 108], ['mr', 'em', 'noite', 80]
    ];
    epe.forEach(function (r, i) { add('estudantes_por_etapa', { id: 'epe-' + ctx.pad(i + 1, 2), escola_id: r[0], etapa_id: r[1], turno: r[2], estudantes: r[3] }); });

    /* ---- Contas de responsáveis (somas 2.860 e 2.031) ---- */
    [['hz', 358, 262], ['cm', 428, 304], ['ip', 390, 280], ['au', 266, 186], ['jt', 505, 356], ['pv', 197, 146], ['nc', 124, 82], ['mr', 592, 415]]
      .forEach(function (c) { add('contas_responsaveis', { escola_id: c[0], vinculadas: c[1], acessaram_periodo: c[2] }); });

    /* ---- Indicadores mensais (gerado): fev–set, variação ±1,5 ponto em torno do período, média igual a ele ---- */
    var meses = D.listaMeses('2026-02-01', D.HOJE);
    escolas.forEach(function (e) {
      var base = e[8], desvios = [], soma = 0;
      for (var m = 0; m < meses.length; m++) { var d = rnd.decimal(-1.5, 1.5, 2); desvios.push(d); soma += d; }
      var media = soma / meses.length;
      meses.forEach(function (mes, i) {
        var freq = Math.round((base + desvios[i] - media) * 10) / 10;
        var letivos = D.diasLetivos(mes + '-01', mes === D.mesChave(D.HOJE) ? D.HOJE : D.fimMes(mes + '-01')).length;
        var registros = Math.round(letivos * e[5] * rnd.decimal(0.86, 0.98, 2));
        add('indicadores_escola_mensal', { id: 'indm-' + e[0] + '-' + mes.slice(5), escola_id: e[0], mes: mes, frequencia: freq, registros_aula: registros });
      });
    });

    /* ---- Movimentações: 20 (12 matrículas, 5 transferências, 3 remanejamentos; 3 a revisar) ---- */
    var movs = [
      ['matricula', null, 'hz', '2026-08-03'], ['matricula', null, 'cm', '2026-08-04'], ['matricula', null, 'jt', '2026-08-05'], ['matricula', null, 'mr', '2026-08-10'],
      ['matricula', null, 'au', '2026-08-11'], ['matricula', null, 'ip', '2026-08-12'], ['matricula', null, 'pv', '2026-08-17'], ['matricula', null, 'hz', '2026-08-18'],
      ['matricula', null, 'nc', '2026-08-19'], ['matricula', null, 'jt', '2026-08-24'], ['matricula', null, 'cm', '2026-09-01'], ['matricula', null, 'mr', '2026-09-08'],
      ['transferencia', 'cm', 'hz', '2026-08-06'], ['transferencia', 'jt', 'ip', '2026-08-13'], ['transferencia', 'hz', 'jt', '2026-08-20'],
      ['transferencia', 'au', 'pv', '2026-09-02'], ['transferencia', 'mr', 'hz', '2026-09-09'],
      ['remanejamento', 'hz', 'hz', '2026-08-07'], ['remanejamento', 'jt', 'jt', '2026-08-21'], ['remanejamento', 'cm', 'cm', '2026-09-10']
    ];
    var aRevisar = { 10: true, 16: true, 19: true };
    movs.forEach(function (m, i) {
      add('movimentacoes', { id: 'mov-' + ctx.pad(i + 1, 2), tipo: m[0], escola_origem_id: m[1], escola_destino_id: m[2], data: m[3], situacao: aRevisar[i] ? 'a_revisar' : 'concluida' });
    });

    /* ---- Planos de ação (sinal para análise humana, sem classificação punitiva) ---- */
    var planos = [
      ['pla-01', 'rede', null, 'Acompanhamento de frequência nas unidades rurais', 'Frequência do período abaixo de 92% na E. M. Nascente: sinal para análise com a equipe da unidade.', 'prof-rede-01', '2026-10-30', 'atencao',
        [['Reunião com a direção da unidade', true], ['Levantamento das ausências por turma', true], ['Plano de contato com as famílias', false], ['Revisão em 30 dias', false]]],
      ['pla-02', 'escola', 'hz', 'Atualização dos diários de classe', 'Diários em dia em 91,7%; meta interna de 95% até o fim do bimestre.', 'prof-dir-01', '2026-10-02', 'no_prazo',
        [['Lembrete semanal à equipe docente', true], ['Apoio da coordenação aos professores com pendência', false], ['Conferência no conselho de classe', false]]],
      ['pla-03', 'rede', null, 'Ocupação das salas na E. M. Jatobá', 'Ocupação em 94% da capacidade; prever demanda de 2027.', 'prof-rede-01', '2026-11-27', 'no_prazo',
        [['Projeção de matrículas por etapa', true], ['Estudo de uso dos espaços', false], ['Proposta para o planejamento 2027', false]]],
      ['pla-04', 'escola', 'mr', 'Adesão das famílias ao aplicativo', 'Contas que acessaram no período: 70% das vinculadas; reforçar orientação nas reuniões.', 'prof-dir-08', '2026-10-16', 'no_prazo',
        [['Orientação na reunião de pais', true], ['Material de apoio impresso', true], ['Nova medição em outubro', false]]],
      ['pla-05', 'rede', null, 'Cardápios publicados até sexta-feira', 'Cardápios da semana publicados às famílias com antecedência em todas as unidades.', 'prof-nutri-01', '2026-09-25', 'atencao',
        [['Calendário de publicação com as unidades', true], ['Revisão nutricional centralizada', false], ['Publicação automática na agenda', false]]],
      ['pla-06', 'escola', 'au', 'Manutenção da cobertura do pátio', 'Chamado de manutenção com prazo vencido; acompanhar com a secretaria.', 'prof-dir-04', '2026-08-28', 'concluido',
        [['Vistoria técnica', true], ['Execução do reparo', true], ['Conferência final', true]]]
    ];
    planos.forEach(function (p) {
      add('planos_acao', { id: p[0], escopo: p[1], escola_id: p[2], titulo: p[3], motivo: p[4], responsavel_id: p[5], prazo: p[6], situacao: p[7] });
      p[8].forEach(function (e, i) { add('planos_acao_etapas', { id: p[0] + '-e' + (i + 1), plano_id: p[0], ordem: i + 1, texto: e[0], feito: e[1] }); });
    });

    /* ---- Pendências do dashboard (Horizonte: documentos 6, justificativas 3; diários calculados de aulas) ---- */
    [['hz', 'documentos', 6], ['hz', 'justificativas', 3], ['hz', 'solicitacoes', 4],
     ['cm', 'documentos', 9], ['cm', 'justificativas', 5], ['cm', 'diarios', 3],
     ['ip', 'documentos', 4], ['ip', 'justificativas', 2], ['ip', 'diarios', 1],
     ['au', 'documentos', 5], ['au', 'justificativas', 4], ['au', 'diarios', 2],
     ['jt', 'documentos', 11], ['jt', 'justificativas', 6], ['jt', 'diarios', 4],
     ['pv', 'documentos', 2], ['pv', 'justificativas', 1], ['pv', 'diarios', 0],
     ['nc', 'documentos', 3], ['nc', 'justificativas', 2], ['nc', 'diarios', 1],
     ['mr', 'documentos', 12], ['mr', 'justificativas', 7], ['mr', 'diarios', 3]]
      .forEach(function (p, i) { add('pendencias_escola', { id: 'pen-' + ctx.pad(i + 1, 2), escola_id: p[0], tipo: p[1], quantidade: p[2] }); });

    /* ---- Academy na rede (agregados; só linhas com oferta escolar; somas 640 / 286 / 4.820) ---- */
    [['hz', 'kids', 42, 18, 300], ['hz', 'junior', 38, 16, 290],
     ['cm', 'kids', 96, 44, 720],
     ['ip', 'junior', 88, 40, 680],
     ['au', 'kids', 54, 24, 400],
     ['jt', 'kids', 60, 26, 450], ['jt', 'junior', 56, 24, 420],
     ['pv', 'kids', 44, 20, 330],
     ['nc', 'kids', 26, 10, 190],
     ['mr', 'junior', 64, 28, 480], ['mr', 'future', 72, 36, 560]]
      .forEach(function (a, i) { add('academy_indicadores', { id: 'aci-' + ctx.pad(i + 1, 2), escola_id: a[0], linha_id: a[1], estudantes_ativos: a[2], conclusoes: a[3], horas: a[4] }); });
    [['Lógica e sequências', 142], ['Pensamento computacional', 118], ['Princípios de tecnologia', 96], ['Criatividade digital', 88], ['Cidadania digital', 74], ['Educação financeira', 52]]
      .forEach(function (tm, i) { add('academy_temas_uso', { id: 'act-' + ctx.pad(i + 1, 2), tema: tm[0], inscricoes: tm[1] }); });

    /* ---- Configuração da demonstração ---- */
    add('marcas', { id: 'bfco', nome_produto: 'BF&CO. Class', nome_curto: 'Class', simbolo: 'bfco', tema: 'bfco' });
    add('marcas', { id: 'rede', nome_produto: 'Rede Municipal Exemplo', nome_curto: 'Rede Exemplo', simbolo: 'rede', tema: 'rede' });
    [['frequencia_minima', '75%', 'Frequência mínima de referência (a validar com a rede)'],
     ['ano_letivo', '2026', 'Ano letivo em andamento'],
     ['bimestres', '4', 'Períodos avaliativos por ano'],
     ['publicacao_cardapio', 'sexta-feira anterior', 'Prazo de publicação do cardápio às famílias (a validar)'],
     ['prazo_documentos', '5 dias úteis', 'Prazo de referência para solicitações de documentos (a validar)'],
     ['canal_familias', 'aplicativo e atendimento presencial', 'Canais de atendimento às famílias']]
      .forEach(function (p, i) { add('parametros_rede', { id: 'par-' + ctx.pad(i + 1, 2), chave: p[0], valor: p[1], descricao: p[2] }); });
    [['secretaria', 'Secretaria de Educação', 'Rede e unidades vinculadas, indicadores consolidados e administração autorizada.', 'rede'],
     ['gestao', 'Gestão escolar', 'Dados da própria escola e funções conforme atribuição (direção, coordenação, secretaria escolar).', 'escola'],
     ['professor', 'Professor', 'Turmas e estudantes sob sua responsabilidade; diário, atividades e comunicação institucional.', 'turmas'],
     ['familia', 'Família / responsável', 'Somente estudantes cujo vínculo esteja autorizado.', 'vinculos'],
     ['estudante', 'Estudante', 'Próprias informações e conteúdo autorizado; navegação adequada à etapa.', 'proprio']]
      .forEach(function (p) { add('perfis_acesso', { id: 'pa-' + p[0], nome: p[1], descricao: p[2], escopo: p[3] }); });
  });
})(window.BFCO);
