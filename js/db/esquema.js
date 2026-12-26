/* js/db/esquema.js — lista de tabelas, prefixos de id e chaves estrangeiras (MD §3).
   db.js cria as tabelas a partir daqui; verificar.js confere cada fk (toda fk preenchida aponta para linha existente).
   fk com valor null/undefined é permitida (campos opcionais). Tabelas polimórficas declaram ref: { tabela, id, mapa }.
   CURRICULARES lista as tabelas do currículo oficial: nenhuma tabela academy_* pode ter fk para elas (MD §2). */
(function (BFCO) {
  'use strict';

  var T = {
    /* 3.1 Estrutura da rede */
    rede:               { prefixo: 'rede', fks: { ano_letivo_atual_id: 'anos_letivos' } },
    escolas:            { prefixo: 'esc', fks: { rede_id: 'rede', responsavel_id: 'profissionais' } },
    anos_letivos:       { prefixo: 'al', fks: {} },
    periodos:           { prefixo: 'per', fks: { ano_letivo_id: 'anos_letivos' } },
    etapas:             { prefixo: 'etp', fks: {} },
    series:             { prefixo: 'ser', fks: { etapa_id: 'etapas' } },
    salas:              { prefixo: 'sala', fks: { escola_id: 'escolas' } },
    turmas:             { prefixo: 'tur', fks: { escola_id: 'escolas', ano_letivo_id: 'anos_letivos', serie_id: 'series', sala_id: 'salas', regente_id: 'profissionais' } },
    disciplinas:        { prefixo: 'dis', fks: {} },
    turma_disciplinas:  { prefixo: 'td', fks: { turma_id: 'turmas', disciplina_id: 'disciplinas', profissional_id: 'profissionais' } },
    horarios:           { prefixo: 'hor', fks: { turma_id: 'turmas', disciplina_id: 'disciplinas' } },

    /* 3.2 Pessoas e vínculos */
    profissionais:      { prefixo: 'prof', fks: {} },
    lotacoes:           { prefixo: 'lot', fks: { profissional_id: 'profissionais', escola_id: 'escolas' } },
    estudantes:         { prefixo: 'est', fks: { rota_id: 'rotas' } },   // rota_id (E9b): rota de transporte que o estudante usa; nunca listado por rota
    matriculas:         { prefixo: 'mat', fks: { estudante_id: 'estudantes', turma_id: 'turmas', ano_letivo_id: 'anos_letivos' } },
    responsaveis:       { prefixo: 'resp', fks: {} },
    vinculos:           { prefixo: 'vin', fks: { responsavel_id: 'responsaveis', estudante_id: 'estudantes' } },
    usuarios_demo:      { prefixo: 'ud', fks: { escola_id: 'escolas' }, ref: { tabela: 'ref_tabela', id: 'ref_id' } },

    /* 3.3 Rotina pedagógica (currículo oficial) */
    aulas:              { prefixo: 'aula', fks: { turma_id: 'turmas', disciplina_id: 'disciplinas', profissional_id: 'profissionais' } },
    frequencias:        { prefixo: 'frq', fks: { aula_id: 'aulas', estudante_id: 'estudantes', justificativa_id: 'justificativas' } },
    justificativas:     { prefixo: 'jus', fks: { estudante_id: 'estudantes', responsavel_id: 'responsaveis' } },
    atividades:         { prefixo: 'atv', fks: { turma_id: 'turmas', disciplina_id: 'disciplinas', profissional_id: 'profissionais' } },
    entregas:           { prefixo: 'ent', fks: { atividade_id: 'atividades', estudante_id: 'estudantes' } },
    avaliacoes:         { prefixo: 'ava', fks: { turma_id: 'turmas', disciplina_id: 'disciplinas', periodo_id: 'periodos' } },
    notas:              { prefixo: 'nota', fks: { avaliacao_id: 'avaliacoes', estudante_id: 'estudantes' } },
    materiais:          { prefixo: 'matl', fks: { turma_id: 'turmas', disciplina_id: 'disciplinas' } },
    registros_pedagogicos: { prefixo: 'reg', fks: { estudante_id: 'estudantes', autor_id: 'profissionais' } },
    portfolio_itens:    { prefixo: 'port', fks: { estudante_id: 'estudantes' }, ref: { tabela: 'origem', id: 'ref_id', mapa: { atividade: 'atividades', academy: 'academy_matriculas' } } },

    /* 3.4 Agenda e comunicação */
    eventos:            { prefixo: 'evt', fks: { escola_id: 'escolas', turma_id: 'turmas', atividade_id: 'atividades' } },
    comunicados:        { prefixo: 'com', fks: { escola_id: 'escolas', turma_id: 'turmas', autor_id: 'profissionais' } },
    leituras_comunicado: { prefixo: 'lei', fks: { comunicado_id: 'comunicados', responsavel_id: 'responsaveis' } },
    conversas:          { prefixo: 'cnv', fks: { escola_id: 'escolas', turma_id: 'turmas', estudante_id: 'estudantes', responsavel_id: 'responsaveis', profissional_id: 'profissionais' } },
    mensagens:          { prefixo: 'msg', fks: { conversa_id: 'conversas' }, ref: { tabela: 'autor_tipo', id: 'autor_id', mapa: { responsavel: 'responsaveis', profissional: 'profissionais', estudante: 'estudantes', sistema: null } } },
    reunioes:           { prefixo: 'reu', fks: { escola_id: 'escolas', responsavel_id: 'responsaveis', profissional_id: 'profissionais', estudante_id: 'estudantes' } },
    notificacoes:       { prefixo: 'ntf', fks: {}, ref: { tabela: 'ref_tabela', id: 'ref_id' }, destinatario: { tabela: 'destinatario_tipo', id: 'destinatario_id', mapa: { usuario_demo: 'usuarios_demo', responsavel: 'responsaveis', estudante: 'estudantes', profissional: 'profissionais' } } },
    galeria_albuns:     { prefixo: 'alb', fks: { escola_id: 'escolas', evento_id: 'eventos', turma_id: 'turmas' } },
    autorizacoes:       { prefixo: 'aut', fks: { evento_id: 'eventos', estudante_id: 'estudantes', responsavel_id: 'responsaveis' } },
    solicitacoes_documentos: { prefixo: 'sol', fks: { escola_id: 'escolas', estudante_id: 'estudantes', responsavel_id: 'responsaveis' } },
    preferencias_notificacao: { prefixo: 'pref', fks: { responsavel_id: 'responsaveis' } },

    /* 3.5 Operações escolares */
    cardapios:          { prefixo: 'card', fks: { escola_id: 'escolas', responsavel_id: 'profissionais' } },
    execucao_merenda:   { prefixo: 'exm', fks: { escola_id: 'escolas' } },
    estoque_itens:      { prefixo: 'estq', fks: { escola_id: 'escolas' } },
    restricoes_alimentares: { prefixo: 'rest', fks: { estudante_id: 'estudantes' } },
    rotas:              { prefixo: 'rota', fks: { escola_id: 'escolas' } },
    avisos_transporte:  { prefixo: 'avt', fks: { rota_id: 'rotas' } },
    chamados:           { prefixo: 'cham', fks: { escola_id: 'escolas', responsavel_id: 'profissionais' } },
    chamados_historico: { prefixo: 'chh', fks: { chamado_id: 'chamados' } },
    patrimonio_itens:   { prefixo: 'pat', fks: { escola_id: 'escolas' } },
    biblioteca_itens:   { prefixo: 'bib', fks: { escola_id: 'escolas' } },
    reservas_espacos:   { prefixo: 'resv', fks: { sala_id: 'salas', profissional_id: 'profissionais' } },

    /* 3.6 Gestão da rede e indicadores (agregados) */
    indicadores_escola: { prefixo: 'ind', pk: 'escola_id', fks: { escola_id: 'escolas' } },
    indicadores_escola_mensal: { prefixo: 'indm', fks: { escola_id: 'escolas' } },
    estudantes_por_etapa: { prefixo: 'epe', fks: { escola_id: 'escolas', etapa_id: 'etapas' } },
    contas_responsaveis: { prefixo: 'cta', pk: 'escola_id', fks: { escola_id: 'escolas' } },
    movimentacoes:      { prefixo: 'mov', fks: { escola_origem_id: 'escolas', escola_destino_id: 'escolas' } },
    planos_acao:        { prefixo: 'pla', fks: { escola_id: 'escolas', responsavel_id: 'profissionais' } },
    planos_acao_etapas: { prefixo: 'ple', fks: { plano_id: 'planos_acao' } },
    pendencias_escola:  { prefixo: 'pen', fks: { escola_id: 'escolas' } },

    /* 3.7 BF&CO. Academy — só estudante_id e escola_id ligam à Class (MD §2) */
    academy_linhas:     { prefixo: 'acl', fks: {}, academy: true },
    academy_cursos:     { prefixo: 'acd', fks: { linha_id: 'academy_linhas' }, academy: true },
    academy_modulos:    { prefixo: 'acm', fks: { curso_id: 'academy_cursos' }, academy: true },
    academy_aulas:      { prefixo: 'aca', fks: { modulo_id: 'academy_modulos' }, academy: true },
    academy_matriculas: { prefixo: 'am', fks: { estudante_id: 'estudantes', curso_id: 'academy_cursos' }, academy: true },
    academy_progresso:  { prefixo: 'ap', fks: { matricula_id: 'academy_matriculas', aula_id: 'academy_aulas' }, academy: true },
    academy_certificados: { prefixo: 'acert', fks: { matricula_id: 'academy_matriculas' }, academy: true },
    academy_indicadores: { prefixo: 'aci', fks: { escola_id: 'escolas', linha_id: 'academy_linhas' }, academy: true },
    academy_temas_uso:  { prefixo: 'act', fks: {}, academy: true },

    /* 3.8 Configuração da demonstração */
    marcas:             { prefixo: 'marca', fks: {} },
    parametros_rede:    { prefixo: 'par', fks: {} },
    perfis_acesso:      { prefixo: 'pa', fks: {} },

    /* 3.9 Inclusão e acessibilidade (E11a; CTX §22). Nenhuma tabela guarda diagnóstico, CID, laudo ou nome de condição */
    preferencias_acessibilidade: { prefixo: 'pac', fks: {}, ref: { tabela: 'pessoa_tipo', id: 'pessoa_id', mapa: { responsavel: 'responsaveis', estudante: 'estudantes', profissional: 'profissionais' } } },
    mudancas_rotina:    { prefixo: 'mud', fks: { turma_id: 'turmas' } },
    cartoes_comunicacao: { prefixo: 'caa', fks: {} },

    /* 3.9 (E11b) A escola organizando o apoio: o que ajuda, plano, metas e evolução. Sem diagnóstico, CID ou laudo.
       adaptacoes nasce vazia (só em tempo de execução para atividades); indicadores_inclusao_escola é só agregado */
    apoios_estudante:   { prefixo: 'apo', fks: { estudante_id: 'estudantes' } },
    peis:               { prefixo: 'pei', fks: { estudante_id: 'estudantes', periodo_id: 'periodos', profissional_aee_id: 'profissionais' } },
    pei_metas:          { prefixo: 'meta', fks: { pei_id: 'peis' } },
    pei_registros:      { prefixo: 'peir', fks: { meta_id: 'pei_metas', autor_id: 'profissionais' } },
    atendimentos_aee:   { prefixo: 'aee', fks: { estudante_id: 'estudantes', profissional_id: 'profissionais', sala_id: 'salas' } },
    adaptacoes:         { prefixo: 'adp', fks: { estudante_id: 'estudantes' }, ref: { tabela: 'ref_tabela', id: 'ref_id' } },
    diario_casa_escola: { prefixo: 'dce', fks: { estudante_id: 'estudantes' }, ref: { tabela: 'autor_tipo', id: 'autor_id', mapa: { familia: 'responsaveis', escola: 'profissionais' } } },
    indicadores_inclusao_escola: { prefixo: 'iinc', fks: { escola_id: 'escolas' } }
  };

  Object.keys(T).forEach(function (nome) { T[nome].nome = nome; T[nome].pk = T[nome].pk || 'id'; });

  var CURRICULARES = ['notas', 'frequencias', 'avaliacoes', 'disciplinas', 'matriculas', 'turmas', 'aulas', 'atividades', 'entregas', 'turma_disciplinas', 'horarios', 'periodos', 'series'];

  BFCO.db.esquema = {
    tabelas: T,
    nomes: Object.keys(T),
    CURRICULARES: CURRICULARES,
    de: function (nome) { return T[nome] || null; }
  };
})(window.BFCO);
