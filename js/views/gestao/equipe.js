/* js/views/gestao/equipe.js — G10 Equipe (#/gestao/equipe; PLANO §3.4, §6 E9a; CTX §6.3): profissionais lotados na unidade,
   com filtros por função e vínculo, carga horária, disciplinas e turmas. Só consulta: nenhuma avaliação de desempenho,
   nenhum dado pessoal além do nome fictício e da função. Nas unidades sem lista nominal, mostra o agregado. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q;
  var P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, O = BFCO.views.comum.oper;
  var FUNCOES = ['professor', 'professor_aee', 'direcao', 'coordenacao', 'secretaria_escolar', 'apoio_escolar', 'apoio', 'nutricao', 'gestao_rede'];
  var ICONE = { professor: 'menu_book', direcao: 'school', coordenacao: 'supervisor_account', secretaria_escolar: 'badge', apoio: 'handyman', nutricao: 'restaurant', gestao_rede: 'account_balance', professor_aee: 'diversity_3', apoio_escolar: 'support' };

  BFCO.views.gestao.equipe = {
    titulo: function () { return 'Equipe'; },
    tabelas: ['profissionais', 'lotacoes', 'turma_disciplinas'],
    render: function (ctx) {
      var local = ctx.local, escola = G.escolaAtual(ctx), nominal = G.temNominal(escola.id), ind = q.indicadoresEscola(escola.id);
      local.funcao = local.funcao || 'todas'; local.vinculo = local.vinculo || 'todos'; local.busca = local.busca || ''; local.tab = local.tab || {};
      var cabecalho = P.cabecalho({ eyebrow: G.eyebrow(ctx), titulo: 'Equipe', sub: 'Quem trabalha na unidade: função, vínculo, carga horária e, para professores, disciplinas e turmas.' });
      if (!nominal) {
        return h('section', { class: 'view view-gestao-equipe' }, cabecalho,
          O.faixa([
            G.stat('menu_book', 'c-equipe', 'Professores', ind ? T.numero(ind.professores) : '—', 'indicador agregado da unidade'),
            G.stat('class', 'c-pedag', 'Turmas', ind ? T.numero(ind.turmas) : '—', 'no ano letivo'),
            G.stat('groups', 'c-aluno', 'Estudantes por professor', ind && ind.professores ? T.numero(Math.round(10 * ind.estudantes / ind.professores) / 10) : '—', 'média da unidade')
          ]),
          G.hintNominal({ complemento: 'da equipe' }), h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
      }
      var todos = q.equipeDaEscola(escola.id);
      function conta(f) { return todos.filter(function (p) { return p.funcaoLotacao === f; }).length; }
      function filtrar() {
        return todos.filter(function (p) {
          return (local.funcao === 'todas' || p.funcaoLotacao === local.funcao) && (local.vinculo === 'todos' || p.vinculo === local.vinculo) && (!local.busca || ui.filtros.casa(p.nome + ' ' + p.disciplinas.join(' '), local.busca));
        });
      }
      function resumo(l) { return G.plural(l.length, 'profissional', 'profissionais') + (l.length !== todos.length ? ' no filtro' : ''); }
      var lista = filtrar();
      var tabela = ui.tabela({ caption: 'Equipe · ' + escola.nome_curto, estado: local.tab, porPagina: 12, selo: true, unidade: 'profissionais', linhas: lista, idLinha: function (p) { return p.id; },
        vazio: { icone: 'badge', titulo: 'Nenhum profissional neste filtro', texto: 'Troque a função, o vínculo ou limpe a busca.' },
        colunas: [
          { chave: 'nome', rotulo: 'Profissional', render: function (p) { return h('div', { class: 'td-pessoa' }, ui.avatar(ui.iniciais(p.nome), { tam: 'sm' }), h('span', { class: 'tbl-link' }, p.nome)); } },
          { chave: 'funcao', rotulo: 'Função', valor: function (p) { return T.rotulo('funcao', p.funcaoLotacao); }, render: function (p) { return ui.pill(T.rotulo('funcao', p.funcaoLotacao), { sm: true, icone: ICONE[p.funcaoLotacao] || 'badge' }); } },
          { chave: 'vinculo', rotulo: 'Vínculo', valor: function (p) { return p.vinculo; }, render: function (p) { return T.rotulo('vinculo', p.vinculo); } },
          { chave: 'carga_horaria', rotulo: 'Carga horária', num: true, valor: function (p) { return p.carga_horaria; }, render: function (p) { return h('span', { class: 'mono' }, p.carga_horaria + ' h/sem'); } },
          { chave: 'disciplinas', rotulo: 'Disciplinas', ordenavel: false, classeTd: 'td-texto', render: function (p) { return p.disciplinas.length ? p.disciplinas.join(', ') : h('span', { class: 'td-sec' }, '—'); } },
          { chave: 'turmasQtd', rotulo: 'Turmas', num: true, valor: function (p) { return p.turmasQtd; }, render: function (p) { return p.turmasQtd ? h('span', { class: 'mono' }, String(p.turmasQtd)) : h('span', { class: 'td-sec' }, '—'); } }
        ] });
      function aplicar() { var l = filtrar(); tabela.atualizar(l); filtros.resumo(resumo(l)); }
      var filtros = ui.filtros({ busca: { valor: local.busca, placeholder: 'Buscar por nome ou disciplina', rotulo: 'Buscar profissional por nome ou disciplina', aoMudar: function (v) { local.busca = v; aplicar(); } },
        chips: [{ chave: 'todas', rotulo: 'Todas', contagem: todos.length }].concat(FUNCOES.filter(conta).map(function (f) { return { chave: f, rotulo: T.rotulo('funcao', f), icone: ICONE[f], contagem: conta(f) }; })),
        ativo: local.funcao, rotuloChips: 'Filtrar por função', aoEscolher: function (c) { local.funcao = c; aplicar(); },
        selects: [{ chave: 'vinculo', rotulo: 'Vínculo', valor: local.vinculo, opcoes: [{ valor: 'todos', rotulo: 'Todos os vínculos' }, { valor: 'efetivo', rotulo: 'Efetivo' }, { valor: 'contratado', rotulo: 'Contratado' }], aoMudar: function (v) { local.vinculo = v; aplicar(); } }],
        resumo: resumo(lista) });
      var efetivos = todos.filter(function (p) { return p.vinculo === 'efetivo'; }).length;
      return h('section', { class: 'view view-gestao-equipe' }, cabecalho,
        O.faixa([
          G.stat('badge', 'c-equipe', 'Profissionais lotados', todos.length, 'na unidade'),
          G.stat('menu_book', 'c-equipe', 'Professores', conta('professor'), 'mesmo número do indicador da rede'),
          G.stat('verified_user', 'c-equipe', 'Efetivos', efetivos, 'de ' + todos.length + ' profissionais'),
          G.stat('assignment_ind', 'c-equipe', 'Contratados', todos.length - efetivos, 'vínculo temporário')
        ]),
        P.card('Profissionais da unidade', h('div', { class: 'stack' }, filtros.el, tabela.el), { icone: 'badge', familia: 'c-equipe', sub: 'Em ordem alfabética · sem avaliação de desempenho' }),
        G.callout(null, 'info', 'Nomes fictícios', 'Os profissionais desta demonstração não existem. No produto, o cadastro e a lotação vêm da Secretaria e a escola só consulta e ajusta o que lhe cabe.'),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: { usarHorizonte: G.usarHorizonte }
  };
})(window.BFCO);
