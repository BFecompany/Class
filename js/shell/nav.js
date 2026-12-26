/* js/shell/nav.js — mapa de navegação por perfil: fonte única dos menus e das rotas (PLANO §1.13, §3).
   PERFIS[perfil].itens: { chave, rotulo, rota, icone, aba } — o shell desktop desenha todos na sidebar; o shell mobile
   desenha as 4 abas (inicio · agenda · mensagens · mais) e põe o resto na tela "Mais". Um menu, dois desenhos.
   ROTAS: todas as 70 telas do inventário (PLANO §3) + comuns. app.js registra cada uma no router; view ausente cai na
   página provisória (views/comum/provisoria.js), para que nenhum link fique morto. 'etapa' diz quando a tela chega. */
(function (BFCO) {
  'use strict';

  // Família do estudante selecionado, com vínculo autorizado e plano de apoio registrado (E11b; CTX §22.3)
  function familiaComPlano() {
    var st = BFCO.store, q = BFCO.q, est = st.get('estudanteFamiliaId');
    return !!est && q.vinculoAutorizado(st.get('personaFamilia'), est) && q.temPlanoDeApoio(est) && !!BFCO.db.um('peis', { estudante_id: est });
  }

  var PERFIS = {
    secretaria: { layout: 'desktop', inicial: '#/secretaria', itens: [
      { chave: 'inicio', rotulo: 'Visão geral', rota: '#/secretaria', icone: 'account_balance' },
      { chave: 'escolas', rotulo: 'Escolas', rota: '#/secretaria/escolas', icone: 'school' },
      { chave: 'indicadores', rotulo: 'Indicadores', rota: '#/secretaria/indicadores', icone: 'bar_chart' },
      { chave: 'matriculas', rotulo: 'Matrículas', rota: '#/secretaria/matriculas', icone: 'how_to_reg' },
      { chave: 'equipe', rotulo: 'Equipe', rota: '#/secretaria/equipe', icone: 'badge' },
      { chave: 'planos', rotulo: 'Planos de ação', rota: '#/secretaria/planos', icone: 'flag' },
      { chave: 'servicos', rotulo: 'Serviços', rota: '#/secretaria/servicos', icone: 'support_agent' },
      { chave: 'inclusao', rotulo: 'Educação inclusiva', rota: '#/secretaria/inclusao', icone: 'diversity_3', rail: 'Inclusão' },
      { chave: 'academy', rotulo: 'Academy na rede', rota: '#/secretaria/academy', icone: 'auto_stories' },
      { chave: 'comunicados', rotulo: 'Comunicados', rota: '#/secretaria/comunicados', icone: 'campaign' },
      { chave: 'relatorios', rotulo: 'Relatórios', rota: '#/secretaria/relatorios', icone: 'description' },
      { chave: 'configuracoes', rotulo: 'Configurações', rota: '#/secretaria/configuracoes', icone: 'settings' }
    ] },
    gestao: { layout: 'desktop', inicial: '#/gestao', itens: [
      { chave: 'inicio', rotulo: 'Início', rota: '#/gestao', icone: 'home' },
      { chave: 'alunos', rotulo: 'Alunos', rota: '#/gestao/alunos', icone: 'person' },
      { chave: 'turmas', rotulo: 'Turmas', rota: '#/gestao/turmas', icone: 'class' },
      { chave: 'equipe', rotulo: 'Equipe', rota: '#/gestao/equipe', icone: 'badge' },
      { chave: 'pedagogico', rotulo: 'Pedagógico', rota: '#/gestao/pedagogico', icone: 'menu_book' },
      { chave: 'inclusao', rotulo: 'Inclusão', rota: '#/gestao/inclusao', icone: 'diversity_3' },
      { chave: 'agenda', rotulo: 'Agenda', rota: '#/gestao/agenda', icone: 'event' },
      { chave: 'comunicacao', rotulo: 'Comunicação', rota: '#/gestao/comunicacao', icone: 'campaign' },
      { chave: 'documentos', rotulo: 'Documentos', rota: '#/gestao/documentos', icone: 'description' },
      { chave: 'merenda', rotulo: 'Merenda', rota: '#/gestao/merenda', icone: 'restaurant' },
      { chave: 'transporte', rotulo: 'Transporte', rota: '#/gestao/transporte', icone: 'directions_bus', grupo: 'Operações' },
      { chave: 'manutencao', rotulo: 'Manutenção', rota: '#/gestao/manutencao', icone: 'build', grupo: 'Operações' },
      { chave: 'operacoes', rotulo: 'Outros módulos', rota: '#/gestao/operacoes', icone: 'inventory_2', grupo: 'Operações' },
      { chave: 'galeria', rotulo: 'Galeria', rota: '#/gestao/galeria', icone: 'photo_library' },
      { chave: 'configuracoes', rotulo: 'Configurações', rota: '#/gestao/configuracoes', icone: 'settings' }
    ] },
    professor: { layout: 'desktop', inicial: '#/professor', itens: [
      { chave: 'inicio', rotulo: 'Início', rota: '#/professor', icone: 'home' },
      { chave: 'turmas', rotulo: 'Minhas turmas', rota: '#/professor/turmas', icone: 'class' },
      { chave: 'diario', rotulo: 'Diário', rota: '#/professor/diario', icone: 'menu_book' },
      { chave: 'atividades', rotulo: 'Atividades', rota: '#/professor/atividades', icone: 'assignment' },
      { chave: 'avaliacoes', rotulo: 'Avaliações', rota: '#/professor/avaliacoes', icone: 'grading' },
      { chave: 'materiais', rotulo: 'Materiais', rota: '#/professor/materiais', icone: 'folder_open' },
      { chave: 'apoios', rotulo: 'Apoios da turma', rota: '#/professor/apoios', icone: 'diversity_3', rail: 'Apoios' },
      { chave: 'agenda', rotulo: 'Agenda', rota: '#/professor/agenda', icone: 'event' },
      { chave: 'mensagens', rotulo: 'Mensagens', rota: '#/professor/mensagens', icone: 'chat' }
    ] },
    familia: { layout: 'mobile', inicial: '#/familia', itens: [
      { chave: 'inicio', rotulo: 'Início', rota: '#/familia', icone: 'home', aba: 'inicio' },
      { chave: 'agenda', rotulo: 'Agenda', rota: '#/familia/agenda', icone: 'event', aba: 'agenda' },
      { chave: 'mensagens', rotulo: 'Mensagens', rota: '#/familia/mensagens', icone: 'chat', aba: 'mensagens' },
      { chave: 'mais', rotulo: 'Mais', rota: '#/familia/mais', icone: 'more_horiz', aba: 'mais' },
      { chave: 'boletim', rotulo: 'Boletim e frequência', rota: '#/familia/boletim', icone: 'grading' },
      // E11b: só aparecem quando o estudante selecionado tem plano de apoio (PEI); para as outras famílias, o menu é o de sempre
      { chave: 'planoApoio', rotulo: 'Plano de apoio', rota: '#/familia/plano-de-apoio', icone: 'diversity_3', rail: 'Plano', visivel: familiaComPlano },
      { chave: 'diario', rotulo: 'Diário casa–escola', rota: '#/familia/diario', icone: 'edit_note', rail: 'Diário', visivel: familiaComPlano },
      { chave: 'merenda', rotulo: 'Merenda', rota: '#/familia/merenda', icone: 'restaurant' },
      { chave: 'documentos', rotulo: 'Documentos e justificativas', rota: '#/familia/documentos', icone: 'description' },
      { chave: 'autorizacoes', rotulo: 'Autorizações', rota: '#/familia/autorizacoes', icone: 'verified_user' },
      { chave: 'galeria', rotulo: 'Galeria', rota: '#/familia/galeria', icone: 'photo_library' },
      { chave: 'transporte', rotulo: 'Transporte', rota: '#/familia/transporte', icone: 'directions_bus' },
      { chave: 'academy', rotulo: 'Academy', rota: '#/familia/academy', icone: 'auto_stories' },
      { chave: 'configuracoes', rotulo: 'Configurações', rota: '#/familia/configuracoes', icone: 'settings' },
      { chave: 'acessibilidade', rotulo: 'Acessibilidade', rota: '#/familia/acessibilidade', icone: 'accessibility_new' }
    ] },
    estudante: { layout: 'mobile', inicial: '#/estudante', itens: [
      { chave: 'inicio', rotulo: 'Início', rota: '#/estudante', icone: 'home', aba: 'inicio' },
      { chave: 'agenda', rotulo: 'Agenda', rota: '#/estudante/agenda', icone: 'event', aba: 'agenda' },
      { chave: 'mensagens', rotulo: 'Mensagens', rota: '#/estudante/mensagens', icone: 'chat', aba: 'mensagens' },
      { chave: 'mais', rotulo: 'Mais', rota: '#/estudante/mais', icone: 'more_horiz', aba: 'mais' },
      { chave: 'atividades', rotulo: 'Atividades', rota: '#/estudante/atividades', icone: 'assignment' },
      { chave: 'disciplinas', rotulo: 'Disciplinas', rota: '#/estudante/disciplinas', icone: 'class' },
      { chave: 'materiais', rotulo: 'Materiais', rota: '#/estudante/materiais', icone: 'folder_open' },
      { chave: 'avaliacoes', rotulo: 'Avaliações', rota: '#/estudante/avaliacoes', icone: 'grading' },
      { chave: 'portfolio', rotulo: 'Portfólio', rota: '#/estudante/portfolio', icone: 'collections_bookmark' },
      { chave: 'rotina', rotulo: 'Minha rotina', rota: '#/estudante/rotina', icone: 'view_timeline' },
      { chave: 'comunicar', rotulo: 'Cartões de comunicação', rota: '#/estudante/comunicar', icone: 'back_hand', rail: 'Cartões' },
      { chave: 'acessibilidade', rotulo: 'Acessibilidade', rota: '#/estudante/acessibilidade', icone: 'accessibility_new' },
      { chave: 'academy', rotulo: 'Academy', rota: '#/academy', icone: 'auto_stories' }
    ] },
    // Sub-shell da Academy (área separada; a persona é a do perfil Estudante). PLANO §3.8 [suposição]
    academy: { layout: 'mobile', inicial: '#/academy', itens: [
      { chave: 'inicio', rotulo: 'Início', rota: '#/academy', icone: 'home', aba: 'inicio' },
      { chave: 'catalogo', rotulo: 'Catálogo', rota: '#/academy/catalogo', icone: 'auto_stories', aba: 'agenda' },
      { chave: 'formacao', rotulo: 'Minha formação', rota: '#/academy/minha-formacao', icone: 'route', aba: 'mensagens' },
      { chave: 'mais', rotulo: 'Mais', rota: '#/academy/mais', icone: 'more_horiz', aba: 'mais' },
      { chave: 'certificados', rotulo: 'Certificados', rota: '#/academy/certificados', icone: 'workspace_premium' },
      { chave: 'voltar', rotulo: 'Voltar ao Class', rota: '#/estudante', icone: 'arrow_back' }
    ] },
    // Academy vista pela Família (E7): só acompanhamento do estudante selecionado (progresso e certificados), sem aulas.
    // Os shells pedem o menu 'academy'; chaveMenu() troca por este quando o perfil em uso é a Família.
    academyFamilia: { layout: 'mobile', inicial: '#/familia/academy', itens: [
      { chave: 'acompanhamento', rotulo: 'Acompanhamento', rota: '#/familia/academy', icone: 'insights', aba: 'inicio' },
      { chave: 'certificados', rotulo: 'Certificados', rota: '#/familia/academy/certificados', icone: 'workspace_premium', aba: 'agenda' },
      { chave: 'voltar', rotulo: 'Voltar ao Class', rota: '#/familia/mais', icone: 'arrow_back', aba: 'mensagens' }
    ] }
  };

  // r(p, grupo, viewNome, titulo, nav, etapa, extra)
  function r(p, grupo, viewNome, titulo, nav, etapa, extra) {
    var perfil = grupo === 'academy' ? 'estudante' : (grupo === 'comum' ? null : grupo);
    var layout = grupo === 'comum' ? 'desktop' : PERFIS[grupo].layout;
    return Object.assign({ p: p, grupo: grupo, viewNome: viewNome, titulo: titulo, nav: nav, etapa: etapa, perfil: perfil, layout: layout, area: grupo === 'academy' ? 'academy' : (grupo === 'comum' ? 'comum' : 'class') }, extra || {});
  }
  var ROTAS = [
    /* Comum (PLANO §3.2) */
    r('/apresentacao/:n', 'comum', 'apresentacao', 'Apresentação', null, 'E8', { shell: 'apresentacao' }),
    r('/demo', 'comum', 'escolhaPerfil', 'Explorar a plataforma', null, 'E1'),
    r('/nao-encontrada', 'comum', 'naoEncontrada', 'Tela não encontrada', null, 'E1'),
    r('/_vitrine', 'comum', 'vitrine', 'Vitrine de componentes e verificação de dados', null, 'E1', { somenteDev: true }),

    /* Secretaria (PLANO §3.3) */
    r('/secretaria', 'secretaria', 'visaoGeral', 'Visão geral da rede', 'inicio', 'E5'),
    r('/secretaria/escolas', 'secretaria', 'escolas', 'Escolas', 'escolas', 'E5'),
    r('/secretaria/escolas/:id', 'secretaria', 'escola', 'Detalhe da unidade', 'escolas', 'E5', { janela: true, pai: '/secretaria/escolas', largura: 720, icone: 'school', familia: 'c-rede' }),
    r('/secretaria/indicadores', 'secretaria', 'indicadores', 'Indicadores', 'indicadores', 'E5'),
    r('/secretaria/matriculas', 'secretaria', 'matriculas', 'Matrículas e movimentações', 'matriculas', 'E9a'),
    r('/secretaria/equipe', 'secretaria', 'equipe', 'Equipe da rede', 'equipe', 'E9a'),
    r('/secretaria/planos', 'secretaria', 'planos', 'Planos de ação', 'planos', 'E9a'),
    r('/secretaria/servicos', 'secretaria', 'servicos', 'Serviços da rede', 'servicos', 'E9a'),
    r('/secretaria/inclusao', 'secretaria', 'inclusao', 'Educação inclusiva', 'inclusao', 'E11b'),
    r('/secretaria/academy', 'secretaria', 'academy', 'Academy na rede', 'academy', 'E9a'),
    r('/secretaria/comunicados', 'secretaria', 'comunicados', 'Comunicados', 'comunicados', 'E9a'),
    r('/secretaria/relatorios', 'secretaria', 'relatorios', 'Relatórios', 'relatorios', 'E9a'),
    r('/secretaria/configuracoes', 'secretaria', 'configuracoes', 'Configurações da rede', 'configuracoes', 'E9a'),

    /* Gestão escolar (PLANO §3.4) */
    r('/gestao', 'gestao', 'inicio', 'Dashboard da escola', 'inicio', 'E4'),
    r('/gestao/alunos', 'gestao', 'alunos', 'Alunos', 'alunos', 'E4'),
    r('/gestao/alunos/:id', 'gestao', 'aluno', 'Detalhe do aluno', 'alunos', 'E4'),
    r('/gestao/turmas', 'gestao', 'turmas', 'Turmas', 'turmas', 'E4'),
    r('/gestao/turmas/:id', 'gestao', 'turma', 'Detalhe da turma', 'turmas', 'E4'),
    r('/gestao/pedagogico', 'gestao', 'pedagogico', 'Coordenação pedagógica', 'pedagogico', 'E4'),
    r('/gestao/agenda', 'gestao', 'agenda', 'Agenda da escola', 'agenda', 'E4'),
    r('/gestao/comunicacao', 'gestao', 'comunicacao', 'Comunicação', 'comunicacao', 'E4'),
    r('/gestao/comunicacao/supervisao', 'gestao', 'supervisao', 'Supervisão de conversas', 'comunicacao', 'E10'),
    r('/gestao/merenda', 'gestao', 'merenda', 'Merenda', 'merenda', 'E4'),
    r('/gestao/equipe', 'gestao', 'equipe', 'Equipe', 'equipe', 'E9a'),
    r('/gestao/documentos', 'gestao', 'documentos', 'Central de solicitações', 'documentos', 'E9a'),
    r('/gestao/transporte', 'gestao', 'transporte', 'Transporte', 'transporte', 'E9a'),
    r('/gestao/manutencao', 'gestao', 'manutencao', 'Manutenção', 'manutencao', 'E9a'),
    r('/gestao/operacoes', 'gestao', 'operacoes', 'Outros módulos', 'operacoes', 'E9a'),
    r('/gestao/galeria', 'gestao', 'galeria', 'Galeria autorizada', 'galeria', 'E9a'),
    r('/gestao/configuracoes', 'gestao', 'configuracoes', 'Configurações da unidade', 'configuracoes', 'E9a'),
    r('/gestao/inclusao', 'gestao', 'inclusao', 'Inclusão', 'inclusao', 'E11b'),
    r('/gestao/inclusao/pei/:id', 'gestao', 'pei', 'Plano de apoio (PEI)', 'inclusao', 'E11b', { janela: true, pai: '/gestao/inclusao', largura: 880, icone: 'diversity_3', familia: 'c-aluno' }),

    /* Professor (PLANO §3.5) */
    r('/professor', 'professor', 'meuDia', 'Meu dia', 'inicio', 'E3'),
    r('/professor/turmas', 'professor', 'turmas', 'Minhas turmas', 'turmas', 'E3'),
    r('/professor/diario', 'professor', 'diario', 'Diário de classe', 'diario', 'E3'),
    r('/professor/atividades', 'professor', 'atividades', 'Atividades', 'atividades', 'E3'),
    r('/professor/atividades/:id', 'professor', 'atividade', 'Detalhe da atividade', 'atividades', 'E3', { janela: true, pai: '/professor/atividades', largura: 720, icone: 'assignment', familia: 'c-pedag' }),
    r('/professor/agenda', 'professor', 'agenda', 'Agenda', 'agenda', 'E3'),
    r('/professor/mensagens', 'professor', 'mensagens', 'Mensagens', 'mensagens', 'E3'),
    r('/professor/avaliacoes', 'professor', 'avaliacoes', 'Avaliações e notas', 'avaliacoes', 'E9b'),
    r('/professor/materiais', 'professor', 'materiais', 'Materiais de apoio', 'materiais', 'E9b'),
    r('/professor/apoios', 'professor', 'apoios', 'Apoios da turma', 'apoios', 'E11b'),

    /* Família (PLANO §3.6) */
    r('/familia', 'familia', 'inicio', 'Início', 'inicio', 'E3'),
    r('/familia/agenda', 'familia', 'agenda', 'Agenda', 'agenda', 'E3'),
    r('/familia/agenda/:id', 'familia', 'compromisso', 'Compromisso', 'agenda', 'E3', { janela: true, pai: '/familia/agenda', largura: 560, icone: 'event', familia: 'c-com' }),
    r('/familia/mensagens', 'familia', 'mensagens', 'Mensagens', 'mensagens', 'E6'),
    r('/familia/mensagens/:id', 'familia', 'conversa', 'Conversa', 'mensagens', 'E6', { janela: true, pai: '/familia/mensagens', largura: 560, icone: 'chat', familia: 'c-com' }),
    r('/familia/boletim', 'familia', 'boletim', 'Boletim e frequência', 'boletim', 'E6'),
    r('/familia/merenda', 'familia', 'merenda', 'Merenda', 'merenda', 'E6'),
    r('/familia/mais', 'familia', 'mais', 'Mais', 'mais', 'E6'),
    r('/familia/academy', 'familia', 'academy', 'Acompanhamento na Academy', 'acompanhamento', 'E7', { area: 'academy' }),
    r('/familia/academy/certificados', 'familia', 'academyCertificados', 'Certificados', 'certificados', 'E7', { area: 'academy' }),
    r('/familia/academy/certificados/:id', 'familia', 'academyCertificado', 'Modelo ilustrativo de certificado', 'certificados', 'E7', { area: 'academy', janela: true, pai: '/familia/academy/certificados', largura: 880, icone: 'workspace_premium', familia: 'c-pedag' }),
    r('/familia/transporte', 'familia', 'transporte', 'Transporte', 'transporte', 'E9b'),
    r('/familia/documentos', 'familia', 'documentos', 'Documentos e justificativas', 'documentos', 'E9b'),
    r('/familia/autorizacoes', 'familia', 'autorizacoes', 'Autorizações', 'autorizacoes', 'E9b'),
    r('/familia/galeria', 'familia', 'galeria', 'Galeria', 'galeria', 'E9b'),
    r('/familia/configuracoes', 'familia', 'configuracoes', 'Configurações', 'configuracoes', 'E9b'),
    r('/familia/plano-de-apoio', 'familia', 'planoApoio', 'Plano de apoio', 'planoApoio', 'E11b'),
    r('/familia/diario', 'familia', 'diario', 'Diário casa–escola', 'diario', 'E11b'),
    r('/familia/acessibilidade', 'familia', 'acessibilidade', 'Acessibilidade', 'acessibilidade', 'E11a', { janela: true, pai: '/familia/mais', largura: 560, icone: 'accessibility_new', familia: 'c-aluno' }),

    /* Estudante (PLANO §3.7) */
    r('/estudante', 'estudante', 'jornada', 'Minha jornada', 'inicio', 'E3'),
    r('/estudante/atividades', 'estudante', 'atividades', 'Atividades', 'atividades', 'E3'),
    r('/estudante/atividades/:id', 'estudante', 'atividade', 'Atividade', 'atividades', 'E3', { janela: true, pai: '/estudante/atividades', largura: 560, icone: 'assignment', familia: 'c-pedag' }),
    r('/estudante/agenda', 'estudante', 'agenda', 'Agenda', 'agenda', 'E6'),
    r('/estudante/mensagens', 'estudante', 'mensagens', 'Mensagens', 'mensagens', 'E6'),
    r('/estudante/mais', 'estudante', 'mais', 'Mais', 'mais', 'E6'),
    r('/estudante/materiais', 'estudante', 'materiais', 'Materiais', 'materiais', 'E9b'),
    r('/estudante/avaliacoes', 'estudante', 'avaliacoes', 'Avaliações', 'avaliacoes', 'E9b'),
    r('/estudante/disciplinas', 'estudante', 'disciplinas', 'Disciplinas', 'disciplinas', 'E9b'),
    r('/estudante/portfolio', 'estudante', 'portfolio', 'Portfólio', 'portfolio', 'E9b'),
    r('/estudante/rotina', 'estudante', 'rotina', 'Minha rotina', 'rotina', 'E11a'),
    r('/estudante/comunicar', 'estudante', 'comunicar', 'Cartões de comunicação', 'comunicar', 'E11a'),
    r('/estudante/acessibilidade', 'estudante', 'acessibilidade', 'Acessibilidade', 'acessibilidade', 'E11a', { janela: true, pai: '/estudante/mais', largura: 560, icone: 'accessibility_new', familia: 'c-aluno' }),

    /* BF&CO. Academy (PLANO §3.8) */
    r('/academy', 'academy', 'home', 'BF&CO. Academy', 'inicio', 'E7'),
    r('/academy/catalogo', 'academy', 'catalogo', 'Catálogo', 'catalogo', 'E7'),
    r('/academy/curso/:id', 'academy', 'curso', 'Curso', 'catalogo', 'E7'),
    r('/academy/curso/:id/aula/:aulaId', 'academy', 'aula', 'Aula', 'catalogo', 'E7'),
    r('/academy/minha-formacao', 'academy', 'minhaFormacao', 'Minha formação', 'formacao', 'E7'),
    r('/academy/certificados', 'academy', 'certificados', 'Certificados', 'certificados', 'E7'),
    r('/academy/certificados/:id', 'academy', 'certificado', 'Modelo ilustrativo de certificado', 'certificados', 'E7', { janela: true, pai: '/academy/certificados', largura: 880, icone: 'workspace_premium', familia: 'c-pedag' }),
    r('/academy/mais', 'academy', 'mais', 'Mais', 'mais', 'E7'),
    r('/academy/acessibilidade', 'academy', 'acessibilidade', 'Acessibilidade', 'mais', 'E11a', { janela: true, pai: '/academy/mais', largura: 560, icone: 'accessibility_new', familia: 'c-aluno' })
  ];

  // Menu da Academy conforme quem está vendo: Estudante (cursos) ou Família (só acompanhamento)
  function chaveMenu(perfil) { return perfil === 'academy' && BFCO.store && BFCO.store.get('perfil') === 'familia' ? 'academyFamilia' : perfil; }
  function itens(perfil) { perfil = chaveMenu(perfil); return PERFIS[perfil] ? PERFIS[perfil].itens.filter(function (it) { return !it.visivel || it.visivel(); }) : []; }
  function abas(perfil) { return itens(perfil).filter(function (i) { return !!i.aba; }); }
  function demais(perfil) { return itens(perfil).filter(function (i) { return !i.aba; }); }
  function rotaInicial(perfil) { perfil = chaveMenu(perfil); return PERFIS[perfil] ? PERFIS[perfil].inicial : '#/demo'; }
  function layoutDe(perfil) { return PERFIS[perfil] ? PERFIS[perfil].layout : 'desktop'; }
  function areaDaRota(def) { return def && def.area ? def.area : 'comum'; }
  function itemAtivo(perfil, def) {
    if (!def || !def.nav) { return null; }
    var lista = itens(perfil);
    for (var i = 0; i < lista.length; i++) { if (lista[i].chave === def.nav) { return lista[i]; } }
    return null;
  }

  /* ---------- Marca em uso (white label, PLANO §1.15; CTX §14.7) ----------
     BF&CO. Class: quadrado sólido + wordmark Tinos (DS §6). Rede Municipal Exemplo (fictícia): símbolo genérico, sem brasão,
     e o nome institucional em duas linhas. A Academy e a capa da apresentação (area 'academy' | 'bfco') são sempre BF&CO. */
  var SIMBOLO_REDE = 'assets/brand/rede-exemplo-simbolo.svg';
  function eRede(area) { return area !== 'academy' && area !== 'bfco' && BFCO.store.get('marca') === 'rede'; }
  function nomeMarca(area) {
    if (area === 'academy') { return BFCO.textos.academy; }
    var m = eRede(area) ? BFCO.db.get('marcas', 'rede') : null;
    return m ? m.nome_produto : BFCO.textos.produto;
  }
  function simbolo(area) {
    var h = BFCO.h;
    if (eRede(area)) { return h('img', { class: 'logo-mark', src: SIMBOLO_REDE, alt: '', 'aria-hidden': 'true' }); }
    return h('span', { class: 'logo-mark' + (area === 'academy' || area === 'bfco' ? ' is-bfco' : ''), 'aria-hidden': 'true' });
  }
  function wordmark(area) {
    var h = BFCO.h;
    if (eRede(area)) { return h('span', { class: 'logo-name duas' }, h('span', null, 'Rede Municipal'), h('span', { class: 'logo-name-light' }, 'Exemplo')); }
    return h('span', { class: 'logo-name' }, 'BF&CO. ', h('span', { class: 'logo-name-light' }, area === 'academy' ? 'Academy' : 'Class'));
  }
  // logo(area, { href, rotulo, classe }): com href vira link; sem href, só a assinatura
  function logo(area, opts) {
    opts = opts || {};
    var attrs = { class: 'logo' + (opts.classe ? ' ' + opts.classe : '') };
    if (opts.href) { attrs.href = opts.href; attrs['aria-label'] = opts.rotulo || nomeMarca(area); }
    else { attrs.role = 'img'; attrs['aria-label'] = opts.rotulo || nomeMarca(area); }
    return BFCO.h(opts.href ? 'a' : 'span', attrs, simbolo(area), wordmark(area));
  }
  // Marca do trilho de 80px: monograma BF&CO. (DS §6.4) ou o símbolo da rede
  function monograma(area) {
    if (eRede(area)) { return BFCO.h('img', { class: 'logo-mono', src: SIMBOLO_REDE, alt: nomeMarca(area) }); }
    return BFCO.h('img', { class: 'logo-mono', src: 'assets/brand/bfco-monograma.svg', alt: 'BF&CO.' });
  }
  BFCO.shell.marca = { eRede: eRede, nome: nomeMarca, simbolo: simbolo, wordmark: wordmark, logo: logo, monograma: monograma };

  BFCO.shell.nav = { PERFIS: PERFIS, ROTAS: ROTAS, itens: itens, abas: abas, demais: demais, rotaInicial: rotaInicial, layoutDe: layoutDe, areaDaRota: areaDaRota, itemAtivo: itemAtivo };
})(window.BFCO);
