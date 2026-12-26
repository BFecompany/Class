/* js/apresentacao/passos.js — conteúdo e composição dos 14 passos da apresentação (CTX §16; PLANO §3.2 C1, §6 E8).
   Cada passo: { rotulo, tom: 'navy' | 'claro', render(A, n) → <section class="ap-passo"> }. A = BFCO.apresentacao
   (apresentacao.js): A.coluna() monta a coluna de texto, A.previaDesktop()/A.previaCelular() montam a TELA REAL do perfil
   (mesma view, mesmos componentes, mesmo BFCO.db) dentro de uma moldura inerte, e A.verNaDemo() leva à rota exata.
   Regras de texto (CTX §1, §16, §21): nenhuma cidade real; nenhum número como resultado comprovado ("benefícios
   pretendidos, a medir após eventual piloto"); Academy sempre formação complementar online, em área separada;
   encerramento com proposta de validação, não oferta contratual. Texto só por BFCO.h (textContent). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q, db = BFCO.db;

  var CURSO_EXEMPLO = 'acd-fundtec';      // "Princípios de tecnologia": o curso do fluxo da demonstração (89% → 100%)
  var ESTUDANTE_FUTURE = 'est-em-01';     // Estudante EM 01, linha Future
  var ESTUDANTE_CLASS = 'est-001';        // Estudante 01, 5º ano A (a turma do Professor(a) 01)

  function passoSecao(classe, filhos) { return h('section', { class: 'ap-passo' + (classe ? ' ' + classe : '') }, filhos); }
  function cartao(icone, familia, titulo, texto, opts) {
    opts = opts || {};
    var filhos = [ui.cti(icone, familia), h('h2', { class: 'ap-cartao-titulo' }, titulo), opts.meta ? h('span', { class: 'ap-cartao-meta' }, opts.meta) : null, h('p', null, texto), opts.extra || null];
    if (opts.href) { return h('a', { class: 'card is-link ap-cartao', href: opts.href, 'aria-label': opts.rotulo || titulo }, filhos); }
    return h('div', { class: 'card ap-cartao' }, filhos);
  }

  /* ---------- 1. Abertura ---------- */
  function abertura(A) {
    return passoSecao('is-capa',
      h('div', { class: 'ap-txt' },
        BFCO.shell.marca.logo('bfco', { classe: 'lg' }),
        h('h1', { class: 'ap-titulo is-capa', tabindex: '-1' }, 'Conectando a educação ao futuro.'),
        h('p', { class: 'ap-lead' }, 'Uma plataforma de gestão e relacionamento escolar para redes de ensino: gestão da rede, rotina das escolas, professores, famílias e estudantes no mesmo núcleo. E a BF&CO. Academy, com formação complementar online.'),
        h('div', { class: 'ap-acoes' },
          h('a', { class: 'btn-primary', href: '#/apresentacao/2' }, 'Iniciar a apresentação', ui.icone('arrow_forward')),
          h('a', { class: 'btn-secondary', href: '#/demo' }, ui.icone('group'), 'Explorar a plataforma')),
        h('p', { class: 'ap-nota' }, 'Apresentação comercial e demonstração navegável. Protótipo com dados fictícios: nenhuma rede, escola ou pessoa real é representada.'),
        h('img', { class: 'assinatura ap-assinatura', src: 'assets/brand/bfco-logo-branco.png', alt: 'BF&CO.', width: '200', height: '50' })));
  }

  /* ---------- 2. Propósito ---------- */
  function proposito(A, n) {
    return passoSecao('is-coluna',
      [A.coluna({ n: n, rotulo: 'Propósito', icone: 'flag', familia: 'c-rede',
        titulo: 'Uma escola conectada, uma rede integrada.',
        lead: 'A BF&CO. Class organiza a gestão, aproxima escola e família e abre espaço para formação complementar. Três pilares, um núcleo comum configurável para cada rede.' }),
      h('div', { class: 'ap-grade g3' },
        cartao('account_balance', 'c-rede', 'Gestão', 'Centralizar a organização administrativa, pedagógica e operacional das escolas e a visão consolidada da rede.'),
        cartao('campaign', 'c-com', 'Conexão', 'Aproximar escola e família por agenda, comunicados, acompanhamento da vida escolar e canais institucionais de atendimento.'),
        cartao('auto_stories', 'c-pedag', 'Formação', 'Disponibilizar cursos livres online da BF&CO. Academy, complementares ao currículo e adequados à faixa etária, com possibilidade de certificado de conclusão.')),
      h('p', { class: 'ap-nota' }, T.avisos.beneficios + '. A Class registra o currículo que a rede já definiu; não cria disciplinas nem altera a grade oficial.')]);
  }

  /* ---------- 3. Arquitetura de públicos ---------- */
  var PUBLICOS = [
    ['secretaria', 'Web', 'Rede e unidades vinculadas, com indicadores consolidados.'],
    ['gestao', 'Web', 'Dados da própria escola, conforme a função de cada pessoa.'],
    ['professor', 'Web responsivo', 'Turmas e estudantes sob sua responsabilidade.'],
    ['familia', 'Celular primeiro', 'Só os estudantes com vínculo autorizado.'],
    ['estudante', 'Celular e web', 'As próprias informações e o conteúdo autorizado.']
  ];
  var NUCLEO = ['Rede de ensino', 'Escolas', 'Anos letivos', 'Etapas e séries', 'Turmas', 'Disciplinas oficiais', 'Professores e estudantes'];
  function arquitetura(A, n) {
    var cadeia = [];
    NUCLEO.forEach(function (nome, i) { if (i) { cadeia.push(ui.icone('chevron_right')); } cadeia.push(h('span', null, nome)); });
    return passoSecao('is-coluna',
      [A.coluna({ n: n, rotulo: 'Arquitetura de públicos', icone: 'group', familia: 'c-equipe',
        titulo: 'Cinco perfis, um núcleo de informação.',
        lead: 'Todos consultam o mesmo núcleo, cada um com a visibilidade que lhe cabe. Escolha um perfil para abrir a demonstração.' }),
      h('div', { class: 'ap-grade g5' }, PUBLICOS.map(function (p) {
        var info = T.perfis[p[0]];
        return cartao(info.icone, info.familia, info.nome, p[2], { meta: p[1], href: BFCO.shell.nav.rotaInicial(p[0]), rotulo: info.nome + ': abrir na demonstração' });
      })),
      h('div', { class: 'card ap-nucleo' },
        h('div', { class: 'ap-nucleo-linha' }, ui.cti('account_balance', 'c-rede', { tam: 'sm' }), h('strong', null, 'Núcleo comum'), h('span', { class: 'ap-cadeia' }, cadeia)),
        h('div', { class: 'ap-nucleo-linha' }, ui.cti('auto_stories', 'c-pedag', { tam: 'sm' }), h('strong', null, T.academy), h('span', { class: 'ap-cadeia' }, 'Formação complementar online, em área separada: não altera notas, frequência, histórico nem a grade oficial.'))),
      h('p', { class: 'ap-nota' }, T.avisos.trocaPerfil)]);
  }

  /* ---------- 4 a 8. Perfis: texto + prévia da tela real + rota exata ---------- */
  function secretaria(A, n) {
    return passoSecao('is-dividido', [
      A.coluna({ n: n, rotulo: 'Secretaria de Educação', icone: 'account_balance', familia: 'c-rede',
        titulo: 'O panorama da rede em uma tela.',
        lead: 'Escolas, matrículas, frequência e demandas consolidadas. Os números são os mesmos que cada escola vê no próprio dashboard.',
        pontos: [
          ['bar_chart', 'c-equipe', 'Indicadores por unidade, etapa e período, sem nenhum dado individual.'],
          ['info', 'c-rede', 'Variações aparecem como sinais para análise humana, nunca como ranking ou decisão automática.'],
          ['flag', 'c-rede', 'Prioridades viram planos de ação, com responsável e prazo.']],
        acoes: [A.verNaDemo('#/secretaria'), A.atalho('Escolas', '#/secretaria/escolas'), A.atalho('Indicadores', '#/secretaria/indicadores')] }),
      A.previaDesktop('#/secretaria')]);
  }
  function gestao(A, n) {
    return passoSecao('is-dividido', [
      A.coluna({ n: n, rotulo: 'Gestão escolar', icone: 'school', familia: 'c-rede',
        titulo: 'O dia da escola, organizado.',
        lead: 'Direção, coordenação e secretaria escolar acompanham alunos, turmas, agenda e pendências da própria unidade.',
        pontos: [
          ['person', 'c-aluno', 'Alunos e turmas com busca, filtros e detalhe; registros sensíveis com acesso restrito.'],
          ['menu_book', 'c-pedag', 'Diários, avaliações e calendário letivo acompanhados pela coordenação.'],
          ['restaurant', 'c-oper', 'Agenda, comunicados e merenda publicados para as famílias.']],
        acoes: [A.verNaDemo('#/gestao?escola=hz'), A.atalho('Alunos', '#/gestao/alunos?escola=hz'), A.atalho('Turmas', '#/gestao/turmas?escola=hz'), A.atalho('Pedagógico', '#/gestao/pedagogico?escola=hz')] }),
      A.previaDesktop('#/gestao?escola=hz')]);
  }
  function professor(A, n) {
    return passoSecao('is-dividido', [
      A.coluna({ n: n, rotulo: 'Professor', icone: 'menu_book', familia: 'c-pedag',
        titulo: 'Chamada, atividade e agenda em poucos cliques.',
        lead: 'O professor registra a presença e publica uma atividade de uma disciplina que já existe na turma. Ela aparece na agenda da família e no portal do estudante.',
        pontos: [
          ['fact_check', 'c-pedag', 'Diário de classe com a chamada do dia e o conteúdo da aula.'],
          ['assignment', 'c-pedag', 'Atividade publicada uma vez, vista pelos três perfis com o mesmo título e prazo.'],
          ['chat', 'c-com', 'Mensagens institucionais com responsáveis, com registro.']],
        acoes: [A.verNaDemo('#/professor/diario?turma=hz-5a'), A.atalho('Atividades', '#/professor/atividades?turma=hz-5a'), A.atalho('Agenda', '#/professor/agenda?turma=hz-5a')] }),
      A.previaDesktop('#/professor/diario?turma=hz-5a')]);
  }
  function familia(A, n) {
    var e = '?estudante=' + ESTUDANTE_CLASS;
    return passoSecao('is-dividido is-celular', [
      A.coluna({ n: n, rotulo: 'Família', icone: 'family_restroom', familia: 'c-aluno',
        titulo: 'A rotina escolar no celular da família.',
        lead: 'Agenda, comunicados, boletim, merenda e contato com a escola, sempre e só dos estudantes com vínculo autorizado.',
        pontos: [
          ['event', 'c-com', 'A atividade publicada pelo professor aparece no dia do prazo.'],
          ['grading', 'c-pedag', 'Boletim, frequência e cardápio conforme a escola publica.'],
          ['chat', 'c-com', 'Canais institucionais com professor, coordenação e secretaria, sem telefone pessoal.']],
        acoes: [A.verNaDemo('#/familia' + e), A.atalho('Agenda', '#/familia/agenda' + e), A.atalho('Mensagens', '#/familia/mensagens' + e), A.atalho('Boletim', '#/familia/boletim' + e), A.atalho('Merenda', '#/familia/merenda' + e)] }),
      A.previaCelular('#/familia' + e)]);
  }
  function estudante(A, n) {
    var e = '?estudante=' + ESTUDANTE_CLASS;
    return passoSecao('is-dividido is-celular', [
      A.coluna({ n: n, rotulo: 'Estudante', icone: 'person', familia: 'c-aluno',
        titulo: 'Um ambiente próprio para estudar.',
        lead: 'Atividades, prazos, avisos e materiais da turma, com densidade adequada à idade. A Academy fica em outra área, com entrada rotulada.',
        pontos: [
          ['assignment', 'c-pedag', 'A mesma atividade do professor, com a situação da própria entrega.'],
          ['person', 'c-aluno', 'Sem ranking, sem perfil público e sem comparação entre colegas.'],
          ['chat', 'c-com', 'Mensagens só com os professores das próprias disciplinas, com registro e acompanhamento da escola.']],
        acoes: [A.verNaDemo('#/estudante' + e), A.atalho('Atividades', '#/estudante/atividades' + e), A.atalho('Agenda', '#/estudante/agenda' + e)] }),
      A.previaCelular('#/estudante' + e)]);
  }

  /* ---------- 9. BF&CO. Academy ---------- */
  function academy(A, n) {
    var e = '?estudante=' + ESTUDANTE_FUTURE;
    var linhas = db.select('academy_linhas', { oferta_escolar: true });
    var est = q.estudante(ESTUDANTE_FUTURE), curso = db.get('academy_cursos', CURSO_EXEMPLO);
    var m = db.um('academy_matriculas', { estudante_id: ESTUDANTE_FUTURE, curso_id: CURSO_EXEMPLO });
    var p = m ? q.progressoCurso(m.id) : null;
    var andamento = p ? h('div', { class: 'card ap-curso' },
      h('div', { class: 'ap-curso-hd' }, ui.cti('play_lesson', 'c-pedag', { tam: 'sm' }),
        h('div', null, h('strong', null, curso ? curso.titulo : 'Curso de exemplo'), h('span', { class: 'ap-cartao-meta' }, ' · ' + (est ? est.nome : '') + ' · linha Future'))),
      h('div', { class: 'ap-curso-prog' }, ui.trilho({ total: p.total, feitas: p.concluidas, unidade: 'etapas', rotulo: 'Etapas concluídas' }), h('span', { class: 'ap-curso-pct' }, p.pct + '%')),
      h('p', null, p.concluido
        ? 'Curso concluído nesta demonstração: o progresso chegou a 100% e o modelo ilustrativo de certificado está disponível.'
        : 'Falta uma etapa. Ao concluí-la na demonstração, o progresso vai de ' + p.pct + '% a 100% e o modelo ilustrativo de certificado fica disponível.')) : null;
    return passoSecao('is-dividido is-celular', [
      A.coluna({ n: n, rotulo: T.academy, icone: 'auto_stories', familia: 'c-pedag',
        titulo: 'Formação complementar online, em área separada.',
        lead: 'Cursos livres produzidos pela BF&CO., por faixa etária. Não alteram notas, frequência, histórico nem a grade oficial.',
        extra: [
          h('ul', { class: 'ap-linhas' }, linhas.map(function (l) {
            return h('li', null, ui.cti('route', 'c-pedag', { tam: 'sm' }), h('span', null, h('strong', null, l.nome), ' · ' + l.faixa + '. ' + l.descricao));
          })),
          andamento],
        acoes: [A.verNaDemo('#/academy/curso/' + CURSO_EXEMPLO + e), A.atalho('Catálogo', '#/academy/catalogo' + e), A.atalho('Certificado ilustrativo', '#/academy/certificados' + e)],
        nota: T.avisos.catalogo + ', a validar. Certificado da demonstração: ' + T.avisos.certificado + '.' }),
      A.previaCelular('#/academy/curso/' + CURSO_EXEMPLO + e)]);
  }

  /* ---------- 10. Inclusão e acessibilidade (E11a e E11b; CTX §16, §22) ---------- */
  var RESP_INCLUSAO = 'resp-002', EST_INCLUSAO = 'est-002';   // Responsável 02 e Estudante 02: personas de inclusão da demonstração
  function inclusao(A, n) {
    var est = q.estudante(EST_INCLUSAO), nome = est ? est.nome : 'Estudante 02';
    var eFam = '?responsavel=' + RESP_INCLUSAO + '&estudante=' + EST_INCLUSAO, eEst = '?estudante=' + EST_INCLUSAO;
    return passoSecao('is-dividido is-celular', [
      A.coluna({ n: n, rotulo: 'Inclusão e acessibilidade', icone: 'diversity_3', familia: 'c-aluno',
        titulo: 'A mesma plataforma para todos.',
        lead: 'Acessibilidade para quem usa e organização do apoio para a escola, dentro da rotina que a turma inteira já tem.',
        extra: [
          h('ul', { class: 'ap-pontos' },
            A.ponto('view_timeline', 'c-aluno', 'Rotina visual e atividade adaptada para a ' + nome + ', com pictogramas e “Ouvir”. Os colegas veem a atividade da turma.'),
            A.ponto('sign_language', 'c-com', 'Comunicado em linguagem simples e com quadro de Libras para o Responsável 02.'),
            A.ponto('diversity_3', 'c-aluno', 'Plano de apoio (PEI) acompanhado pela escola e pela família, com diário casa–escola.'),
            A.ponto('account_balance', 'c-rede', 'Na Secretaria, só números agregados por unidade, em ordem alfabética.'))],
        acoes: [A.verNaDemo('#/familia/plano-de-apoio' + eFam), A.atalho('Rotina da ' + nome, '#/estudante/rotina' + eEst), A.atalho('Apoios da turma', '#/professor/apoios?turma=hz-5a'), A.atalho('Rede: só agregados', '#/secretaria/inclusao')],
        nota: 'A plataforma registra o apoio, nunca o motivo: nenhuma informação de saúde aparece em nenhuma tela. Pictogramas e quadro de Libras são ilustrativos.' }),
      A.previaCelular('#/familia/plano-de-apoio' + eFam)]);
  }

  /* ---------- 11. Indicadores e impacto pretendido ---------- */
  function indicadores(A, n) {
    var S = BFCO.views.secretaria.comum, t = q.totaisRede(), ac = q.academyRede().totais, rede = q.rede();
    var stats = [
      S.stat('school', 'c-rede', 'Escolas', T.numero(t.escolas)),
      S.stat('person', 'c-aluno', 'Estudantes', T.numero(t.estudantes)),
      S.stat('class', 'c-rede', 'Turmas', T.numero(t.turmas)),
      S.stat('badge', 'c-equipe', 'Professores', T.numero(t.professores)),
      S.stat('family_restroom', 'c-aluno', 'Contas de responsáveis', T.numero(t.contasVinculadas), T.numero(t.contasAcessaram) + ' acessaram (' + T.percentual(t.adesaoPct) + ')'),
      S.stat('auto_stories', 'c-pedag', 'Ativos na Academy', T.numero(ac.estudantes_ativos), T.percentual(ac.participacaoPct) + ' dos estudantes'),
      S.stat('workspace_premium', 'c-pedag', 'Conclusões na Academy', T.numero(ac.conclusoes), 'cursos, não pessoas'),
      S.stat('play_lesson', 'c-pedag', 'Horas na Academy', T.numero(ac.horas) + ' h', 'de aprendizagem')
    ];
    return passoSecao('is-dividido is-painel', [
      A.coluna({ n: n, rotulo: 'Indicadores e impacto pretendido', icone: 'bar_chart', familia: 'c-equipe',
        titulo: 'Indicadores para decidir com contexto.',
        lead: 'Painel demonstrativo da ' + (rede ? rede.nome : 'rede') + ', uma rede fictícia. Os números ilustram a interface; não são resultados.',
        extra: [
          h('div', { class: 'callout info' }, ui.icone('info'), h('div', null,
            h('span', { class: 'callout-k' }, T.avisos.beneficios),
            h('p', null, 'Nenhum número desta tela é resultado comprovado. Um piloto poderia medir:'))),
          h('ul', { class: 'ap-pontos' },
            A.ponto('family_restroom', 'c-aluno', 'Adoção: as famílias conseguem acompanhar a rotina?'),
            A.ponto('menu_book', 'c-pedag', 'Registros: como está a atualização de diários e atividades?'),
            A.ponto('fact_check', 'c-pedag', 'Frequência: onde a escola precisa acompanhar ausências?'),
            A.ponto('auto_stories', 'c-pedag', 'Academy: quais trilhas têm participação e conclusão?'))],
        acoes: [A.verNaDemo('#/secretaria/indicadores'), A.atalho('Visão geral da rede', '#/secretaria')] }),
      h('div', { class: 'ap-painel' },
        S.faixa(stats, { nota: 'ativos, conclusões, horas e contas não se somam', classe: 'ap-stats' }),
        h('div', { class: 'card ap-grafico' }, h('h2', { class: 'card-title' }, 'Frequência por escola'),
          S.graficoFrequenciaEscolas(null, { nota: 'Escala de 0 a 100%. Ordem alfabética, sem classificação; a linha tracejada é a média ponderada da rede.' })))]);
  }

  /* ---------- 12. White label ---------- */
  function whiteLabel(A, n) {
    var marca = BFCO.store.get('marca');
    var seg = ui.seg({ rotulo: 'Identidade em uso', classe: 'ap-marca-seg', valor: marca,
      opcoes: db.select('marcas').map(function (m) { return { valor: m.id, rotulo: m.nome_produto }; }),
      aoTrocar: function (v) { A.trocarMarca(v); } });
    return passoSecao('is-dividido', [
      A.coluna({ n: n, rotulo: 'White label', icone: 'palette', familia: 'c-equipe',
        titulo: 'A plataforma veste a identidade de cada rede.',
        lead: 'Nome, símbolo e cores institucionais mudam por configuração. Estrutura, módulos e dados continuam os mesmos, sem reconstruir o sistema.',
        extra: [
          h('div', { class: 'ap-marca' }, h('span', { class: 'legenda', id: 'ap-marca-legenda' }, 'Identidade em uso (troca ao vivo)'), seg.el),
          h('div', { class: 'ap-muda' },
            h('div', null, h('span', { class: 'legenda' }, 'Muda'), h('ul', { class: 'ap-lista' }, h('li', null, 'Nome e símbolo da instituição'), h('li', null, 'Cor de ação e do menu lateral'))),
            h('div', null, h('span', { class: 'legenda' }, 'Não muda'), h('ul', { class: 'ap-lista' }, h('li', null, 'Dados, telas e módulos'), h('li', null, 'Cores de situação, de família e dos gráficos'), h('li', null, 'Cursos e certificados: sempre ' + T.academy))))],
        acoes: [A.verNaDemo('#/gestao?escola=hz'), A.atalho('Ver no celular da família', '#/familia?estudante=' + ESTUDANTE_CLASS)],
        nota: 'Rede Municipal Exemplo é fictícia: símbolo genérico, sem brasão. Nenhuma identidade oficial é usada sem ativo e autorização. ' + T.avisos.tecnologia + '.' }),
      A.previaDesktop('#/gestao?escola=hz', { aberta: true })]);
  }

  /* ---------- 13. Governança e implantação ---------- */
  var FASES = [
    ['Conceito e demonstração', 'Apresentação e protótipo interativo com dados fictícios, para validação comercial inicial.'],
    ['Descoberta', 'Ouvir Secretaria, direção, professores e famílias. Mapear processos, grade oficial, sistemas existentes e requisitos. Definir a oferta da Academy.'],
    ['MVP e piloto', 'Pactuar um escopo viável: cadastros, turmas, diário, agenda, comunicação e acompanhamento familiar, com treinamento, suporte e forma de medir a adoção.'],
    ['Expansão', 'Evoluir a visão de rede, os módulos operacionais, o catálogo da Academy e as integrações validadas.']
  ];
  function governanca(A, n) {
    return passoSecao('is-coluna',
      [A.coluna({ n: n, rotulo: 'Governança e implantação', icone: 'shield_person', familia: 'c-equipe',
        titulo: 'Governança primeiro, implantação por fases.',
        lead: 'Os itens abaixo são requisitos de projeto para um produto real, a validar com a rede antes de um piloto. Este protótipo não os implementa nem alega conformidade.' }),
      h('div', { class: 'ap-grade g3' },
        cartao('shield_person', 'c-equipe', 'Acesso por perfil', 'Cada pessoa vê só a rede, a escola, a turma ou o estudante a que está vinculada. Menor privilégio e registro de alterações.'),
        cartao('verified_user', 'c-aluno', 'Proteção de dados', 'Coleta mínima, cuidado especial com dados de menores e comunicação em canais institucionais, sem contato privado irrestrito.'),
        cartao('handshake', 'c-com', 'Validação de processos', 'Regras da rede, sistemas existentes e integrações são mapeados com as equipes antes de qualquer desenvolvimento de piloto.')),
      h('ol', { class: 'ap-fases', 'aria-label': 'Roadmap proposto em quatro fases' }, FASES.map(function (f, i) {
        return h('li', { class: 'card ap-fase' },
          h('div', { class: 'ap-fase-hd' }, h('span', { class: 'card-step' + (i ? ' todo' : ''), 'aria-hidden': 'true' }, String(i + 1)),
            h('h2', { class: 'ap-fase-titulo' }, h('span', { class: 'sr-only' }, 'Fase ' + (i + 1) + ': '), f[0]),
            i === 0 ? ui.pill('Fase atual', { tom: 'info', icone: 'sync', sm: true }) : null),
          h('p', null, f[1]));
      })),
      h('p', { class: 'ap-nota' }, 'Roadmap proposto, a validar. Escopo, prioridades, cronograma e custos só se definem depois das conversas institucionais.')]);
  }

  /* ---------- 14. Encerramento ---------- */
  var PROXIMOS = [
    'Conversa de descoberta com a Secretaria de Educação, direção, professores e famílias.',
    'Mapeamento dos processos, da grade oficial, dos sistemas existentes e dos requisitos da rede.',
    'Definição conjunta de um piloto viável e de como medir a adoção.'
  ];
  function encerramento(A) {
    return passoSecao('is-capa',
      h('div', { class: 'ap-txt' },
        BFCO.shell.marca.logo('bfco', { classe: 'lg' }),
        h('h1', { class: 'ap-titulo is-capa', tabindex: '-1' }, 'Educação conectada. Oportunidades ampliadas.'),
        h('p', { class: 'ap-lead' }, 'O próximo passo é uma proposta de validação, não uma oferta contratual: entender a rede antes de definir qualquer escopo.'),
        h('ol', { class: 'ap-proximos', 'aria-label': 'Proposta de validação em três passos' }, PROXIMOS.map(function (txt, i) {
          return h('li', null, h('span', { class: 'card-step', 'aria-hidden': 'true' }, String(i + 1)), h('span', null, txt));
        })),
        h('div', { class: 'ap-acoes' },
          h('a', { class: 'btn-primary', href: '#/demo' }, ui.icone('group'), 'Explorar a plataforma'),
          h('a', { class: 'btn-secondary', href: '#/apresentacao/1' }, ui.icone('restart_alt'), 'Rever a apresentação')),
        h('p', { class: 'ap-nota' }, 'Escopo, cronograma, custos e contratação só se definem depois dessas conversas. ' + T.avisos.beneficios + '.'),
        h('div', { class: 'ap-fecho' }, h('img', { class: 'assinatura ap-assinatura', src: 'assets/brand/bfco-logo-branco.png', alt: 'BF&CO.', width: '200', height: '50' }), h('span', null, 'Estrutura para evoluir.'))));
  }

  BFCO.apresentacao = BFCO.apresentacao || {};
  BFCO.apresentacao.PASSOS = [
    { rotulo: 'Abertura', tom: 'navy', render: abertura },
    { rotulo: 'Propósito', tom: 'claro', render: proposito },
    { rotulo: 'Arquitetura de públicos', tom: 'claro', render: arquitetura },
    { rotulo: 'Secretaria de Educação', tom: 'claro', render: secretaria },
    { rotulo: 'Gestão escolar', tom: 'claro', render: gestao },
    { rotulo: 'Professor', tom: 'claro', render: professor },
    { rotulo: 'Família', tom: 'claro', render: familia },
    { rotulo: 'Estudante', tom: 'claro', render: estudante },
    { rotulo: 'BF&CO. Academy', tom: 'claro', render: academy },
    { rotulo: 'Inclusão e acessibilidade', tom: 'claro', render: inclusao },
    { rotulo: 'Indicadores e impacto pretendido', tom: 'claro', render: indicadores },
    { rotulo: 'White label', tom: 'claro', render: whiteLabel },
    { rotulo: 'Governança e implantação', tom: 'claro', render: governanca },
    { rotulo: 'Encerramento', tom: 'navy', render: encerramento }
  ];
})(window.BFCO);
