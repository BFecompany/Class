/* js/views/secretaria/equipe.js — S6 Equipe da rede (#/secretaria/equipe; PLANO §3.3, §6 E9a; CTX §5.2): alocação de
   profissionais por unidade e por função. O total de professores vem do agregado (indicadores_escola); a lista nominal
   cobre só as lotações cadastradas na demonstração. Unidades em ordem alfabética; nenhuma avaliação de desempenho. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q, db = BFCO.db;
  var P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, S = BFCO.views.secretaria.comum;
  var FUNCOES = ['professor', 'professor_aee', 'direcao', 'coordenacao', 'secretaria_escolar', 'apoio_escolar', 'apoio', 'nutricao', 'gestao_rede'];
  var ICONE = { professor: 'menu_book', direcao: 'school', coordenacao: 'supervisor_account', secretaria_escolar: 'badge', apoio: 'handyman', nutricao: 'restaurant', gestao_rede: 'account_balance', professor_aee: 'diversity_3', apoio_escolar: 'support' };

  function lotacoes() {
    return db.select('lotacoes').map(function (l) {
      var p = db.get('profissionais', l.profissional_id), e = db.get('escolas', l.escola_id);
      return p && e ? { id: l.id, profissional: p, escola: e, funcao: l.funcao } : null;
    }).filter(Boolean).sort(function (a, b) { return a.profissional.nome.localeCompare(b.profissional.nome, 'pt-BR', { numeric: true }); });
  }

  BFCO.views.secretaria.equipe = {
    titulo: function () { return 'Equipe da rede'; },
    tabelas: ['profissionais', 'lotacoes', 'indicadores_escola'],
    render: function (ctx) {
      var local = ctx.local;
      local.funcao = local.funcao || 'todas'; local.unidade = local.unidade || ''; local.busca = local.busca || ''; local.tab = local.tab || {}; local.tabUn = local.tabUn || {};
      var tot = q.totaisRede(), rede = q.equipeRede(), todas = lotacoes();
      function conta(f) { return todas.filter(function (l) { return l.funcao === f; }).length; }
      function filtrar() {
        return todas.filter(function (l) { return (local.funcao === 'todas' || l.funcao === local.funcao) && (!local.unidade || l.escola.id === local.unidade) && (!local.busca || ui.filtros.casa(l.profissional.nome, local.busca)); });
      }
      function resumo(l) { return S.plural(l.length, 'lotação', 'lotações') + (l.length !== todas.length ? ' no filtro' : ''); }
      var porUnidade = ui.tabela({ caption: 'Alocação por unidade', estado: local.tabUn, porPagina: 10, linhas: rede, unidade: 'unidades', vazio: { icone: 'school', titulo: 'Sem unidades' },
        colunas: [
          { chave: 'escola', rotulo: 'Unidade', ordenavel: false, render: function (r) { return h('div', null, S.linkEscola(r.escola), h('div', { class: 'td-sec' }, T.rotulo('zona', r.escola.zona) + ' · ' + T.listaTurnos(r.escola.turnos))); } },
          { chave: 'professores', rotulo: 'Professores', num: true, ordenavel: false, render: function (r) { return h('span', { class: 'mono' }, T.numero(r.professores)); } },
          { chave: 'turmas', rotulo: 'Turmas', num: true, ordenavel: false, render: function (r) { return h('span', { class: 'mono' }, T.numero(r.turmas)); } },
          { chave: 'epp', rotulo: 'Estudantes por professor', num: true, ordenavel: false, render: function (r) { return h('span', { class: 'mono' }, r.estudantesPorProfessor === null ? '—' : T.numero(r.estudantesPorProfessor)); } },
          { chave: 'gestao', rotulo: 'Gestão e apoio cadastrados', ordenavel: false, render: function (r) {
            var fs = FUNCOES.filter(function (f) { return r.porFuncao[f]; });
            return fs.length ? h('div', { class: 'td-pills' }, fs.map(function (f) { return ui.pill(T.rotulo('funcao', f) + ' ' + r.porFuncao[f], { sm: true, icone: ICONE[f] }); })) : h('span', { class: 'td-sec' }, '—');
          } }
        ] });
      var lista = filtrar();
      var tabela = ui.tabela({ caption: 'Lotações cadastradas na demonstração', estado: local.tab, porPagina: 10, selo: true, unidade: 'lotações', linhas: lista, idLinha: function (l) { return l.id; },
        vazio: { icone: 'badge', titulo: 'Nenhuma lotação neste filtro', texto: 'Troque a função, a unidade ou limpe a busca.' },
        colunas: [
          { chave: 'nome', rotulo: 'Profissional', valor: function (l) { return l.profissional.nome; }, render: function (l) { return h('div', { class: 'td-pessoa' }, ui.avatar(ui.iniciais(l.profissional.nome), { tam: 'sm' }), h('span', { class: 'tbl-link' }, l.profissional.nome)); } },
          { chave: 'funcao', rotulo: 'Função', valor: function (l) { return T.rotulo('funcao', l.funcao); }, render: function (l) { return ui.pill(T.rotulo('funcao', l.funcao), { sm: true, icone: ICONE[l.funcao] || 'badge' }); } },
          { chave: 'escola', rotulo: 'Unidade', valor: function (l) { return l.escola.nome_curto; }, render: function (l) { return S.linkEscola(l.escola); } },
          { chave: 'vinculo', rotulo: 'Vínculo', valor: function (l) { return l.profissional.vinculo; }, render: function (l) { return T.rotulo('vinculo', l.profissional.vinculo); } },
          { chave: 'ch', rotulo: 'Carga horária', num: true, valor: function (l) { return l.profissional.carga_horaria; }, render: function (l) { return h('span', { class: 'mono' }, l.profissional.carga_horaria + ' h/sem'); } }
        ] });
      function aplicar() { var l = filtrar(); tabela.atualizar(l); filtros.resumo(resumo(l)); }
      var filtros = ui.filtros({ busca: { valor: local.busca, placeholder: 'Buscar profissional', rotulo: 'Buscar profissional por nome', aoMudar: function (v) { local.busca = v; aplicar(); } },
        chips: [{ chave: 'todas', rotulo: 'Todas', contagem: todas.length }].concat(FUNCOES.filter(conta).map(function (f) { return { chave: f, rotulo: T.rotulo('funcao', f), icone: ICONE[f], contagem: conta(f) }; })),
        ativo: local.funcao, rotuloChips: 'Filtrar por função', aoEscolher: function (c) { local.funcao = c; aplicar(); },
        selects: [{ chave: 'unidade', rotulo: 'Unidade', valor: local.unidade, opcoes: [{ valor: '', rotulo: 'Todas as unidades' }].concat(q.escolas().map(function (e) { return { valor: e.id, rotulo: e.nome_curto }; })), aoMudar: function (v) { local.unidade = v; aplicar(); } }],
        resumo: resumo(lista) });
      return h('section', { class: 'view view-secretaria-equipe' },
        P.cabecalho({ eyebrow: S.eyebrow(ctx), titulo: 'Equipe da rede', sub: 'Como os profissionais estão alocados nas unidades, por função. Informação para planejar lotação, não para avaliar pessoas.' }),
        S.faixa([
          G.stat('menu_book', 'c-equipe', 'Professores na rede', T.numero(tot.professores), 'em ' + tot.escolas + ' unidades'),
          G.stat('class', 'c-pedag', 'Turmas', T.numero(tot.turmas), 'no ano letivo'),
          G.stat('groups', 'c-aluno', 'Estudantes por professor', tot.professores ? T.numero(Math.round(10 * tot.estudantes / tot.professores) / 10) : '—', 'média da rede'),
          G.stat('school', 'c-equipe', 'Direções', conta('direcao'), 'uma por unidade')
        ], { nota: 'período ilustrativo' }),
        P.card('Alocação por unidade', porUnidade.el, { icone: 'school', familia: 'c-rede', sub: 'Ordem alfabética · sem classificação de unidades', semPadding: true, classe: 'card-tabela' }),
        P.card('Lotações cadastradas', h('div', { class: 'stack' }, filtros.el, tabela.el), { icone: 'badge', familia: 'c-equipe', sub: 'Nomes fictícios · lista parcial da demonstração' }),
        G.callout(null, 'info', 'Agregado e lista nominal', 'O número de professores por unidade é um indicador agregado da rede. A lista nominal desta demonstração traz a equipe completa da E. M. Horizonte e a direção das demais unidades; por isso os totais das duas tabelas são diferentes.'),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: {}
  };
})(window.BFCO);
