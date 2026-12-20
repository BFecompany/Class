/* js/views/secretaria/escolas.js — S2 Escolas (#/secretaria/escolas; PLANO §3.3, §6 E5; CTX §5.2): resumo da rede, busca por
   nome, chips de etapa e selects de turno e situação, tabela de unidades com capacidade × ocupação (barra de proporção com
   números escritos), frequência e direção. Busca e filtros atualizam só a tabela e o resumo (o campo mantém o foco); clicar
   na linha abre o detalhe em janela (#/secretaria/escolas/:id); estado vazio com .hint-card quando nenhum filtro casa.
   Ordem padrão alfabética; qualquer outra ordem é escolha do usuário pelo cabeçalho (sem ranking de unidades). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q, P = BFCO.views.comum.partes, S = BFCO.views.secretaria.comum, db = BFCO.db;

  function etapaCurta(nome) { return nome.replace('Ensino Fundamental · ', 'EF ').replace('Educação Infantil', 'Ed. Infantil'); }

  BFCO.views.secretaria.escolas = {
    titulo: function () { return 'Escolas'; },
    tabelas: ['escolas', 'indicadores_escola', 'pendencias_escola', 'aulas', 'contas_responsaveis'],
    render: function (ctx) {
      var local = ctx.local, t = q.totaisRede(), todas = q.escolasRede();
      local.busca = local.busca || ''; local.etapa = local.etapa || 'todas'; local.turno = local.turno || 'todos'; local.situacao = local.situacao || 'todas'; local.tabela = local.tabela || {};
      var etapas = db.select('etapas');
      var contEtapa = { todas: todas.length };
      todas.forEach(function (e) { e.etapas.forEach(function (id) { contEtapa[id] = (contEtapa[id] || 0) + 1; }); });

      function filtrar() {
        return todas.filter(function (e) {
          if (local.etapa !== 'todas' && e.etapas.indexOf(local.etapa) < 0) { return false; }
          if (local.turno !== 'todos' && e.turnos.indexOf(local.turno) < 0) { return false; }
          if (local.situacao !== 'todas' && e.situacao !== local.situacao) { return false; }
          if (local.busca && !ui.filtros.casa(e.nome + ' ' + e.nome_curto + ' ' + T.rotulo('zona', e.zona) + ' ' + e.etapas_nomes.join(' '), local.busca)) { return false; }
          return true;
        });
      }
      function filtrado() { return !!(local.busca || local.etapa !== 'todas' || local.turno !== 'todos' || local.situacao !== 'todas'); }
      function resumo(l) { return l.length === todas.length ? S.plural(l.length, 'unidade', 'unidades') : l.length + ' de ' + todas.length + ' unidades'; }
      function textoRodape(l) { var est = l.reduce(function (s, e) { return s + e.ind.estudantes; }, 0), cap = l.reduce(function (s, e) { return s + e.ind.capacidade; }, 0); return 'Ocupação do conjunto: ' + T.numero(est) + ' de ' + T.numero(cap) + ' vagas (' + T.percentual(cap ? 100 * est / cap : 0) + ')'; }
      function limparTudo() { local.busca = ''; local.etapa = 'todas'; local.turno = 'todos'; local.situacao = 'todas'; local.tabela.pagina = 1; BFCO.router.atualizar(); }
      var lista = filtrar();
      var rodape = h('span', null, textoRodape(lista));
      var limpar = h('button', { type: 'button', class: 'lnk', hidden: !filtrado(), onclick: limparTudo }, ui.icone('close'), 'Limpar filtros');
      // Atualização local: só a tabela, o resumo e o rodapé mudam; a barra de filtros (e o foco nela) fica como está
      function atualizar() { var l = filtrar(); local.tabela.pagina = 1; tabela.atualizar(l); filtros.resumo(resumo(l)); rodape.textContent = textoRodape(l); limpar.hidden = !filtrado(); }
      var filtros = ui.filtros({
        busca: { valor: local.busca, placeholder: 'Buscar unidade', rotulo: 'Buscar unidade por nome, etapa ou zona', aoMudar: function (v) { local.busca = v; atualizar(); } },
        chips: [{ chave: 'todas', rotulo: 'Todas as etapas', contagem: contEtapa.todas }].concat(etapas.map(function (et) { return { chave: et.id, rotulo: etapaCurta(et.nome), contagem: contEtapa[et.id] || 0 }; })),
        ativo: local.etapa, rotuloChips: 'Filtrar por etapa de atendimento', aoEscolher: function (c) { local.etapa = c; atualizar(); },
        selects: [
          { chave: 'turno', rotulo: 'Filtrar por turno', valor: local.turno, opcoes: [{ valor: 'todos', rotulo: 'Todos os turnos' }].concat(['manha', 'tarde', 'noite'].map(function (tn) { return { valor: tn, rotulo: T.rotulo('turno', tn) }; })), aoMudar: function (v) { local.turno = v; atualizar(); } },
          { chave: 'situacao', rotulo: 'Filtrar por situação', valor: local.situacao, opcoes: [{ valor: 'todas', rotulo: 'Todas as situações' }, { valor: 'ativa', rotulo: T.situacao('escola', 'ativa').rotulo }, { valor: 'em_implantacao', rotulo: T.situacao('escola', 'em_implantacao').rotulo }], aoMudar: function (v) { local.situacao = v; atualizar(); } }
        ],
        resumo: resumo(lista)
      });
      var tabela = ui.tabela({ caption: 'Escolas da rede com etapas, turnos, capacidade e ocupação, frequência e direção', estado: local.tabela, porPagina: 10, selo: true, unidade: 'unidades', linhas: lista,
        idLinha: function (e) { return e.id; }, aoClicarLinha: function (e) { BFCO.router.ir('#/secretaria/escolas/' + e.id); },
        rodapeExtra: rodape,
        vazio: { icone: 'school', titulo: 'Nenhuma unidade encontrada', texto: 'Nenhuma escola da rede combina busca, etapa, turno e situação escolhidos. Ajuste os filtros para voltar a ver a lista.', acao: { rotulo: 'Limpar filtros', icone: 'close', aoClicar: limparTudo } },
        colunas: [
          { chave: 'nome', rotulo: 'Unidade', valor: function (e) { return e.nome_curto; }, render: function (e) { return h('div', { class: 'td-pessoa td-escola' }, ui.cti('school', 'c-rede', { tam: 'sm' }), h('div', { style: { minWidth: '0' } }, S.linkEscola(e), h('div', { class: 'td-sec' }, T.rotulo('zona', e.zona) + ' · ' + S.plural(e.salas, 'sala', 'salas')))); } },
          { chave: 'etapas', rotulo: 'Etapas', ordenavel: false, render: function (e) { return h('div', { class: 'td-pills' }, e.etapas_nomes.map(function (n) { return ui.pill(etapaCurta(n), { sm: true }); })); } },
          { chave: 'turnos', rotulo: 'Turnos', valor: function (e) { return e.turnos.length; }, render: function (e) { return T.listaTurnos(e.turnos); } },
          { chave: 'ocupacao', rotulo: 'Capacidade × ocupação', num: true, valor: function (e) { return e.ind.ocupacaoPct; }, classe: 'th-prop', render: function (e) { return S.propCelula(e.ind.estudantes, e.ind.capacidade, 'Ocupação de ' + e.nome_curto, T.numero(e.ind.estudantes) + ' de ' + T.numero(e.ind.capacidade) + ' · ' + T.percentual(e.ind.ocupacaoPct)); } },
          { chave: 'turmas', rotulo: 'Turmas', num: true, valor: function (e) { return e.ind.turmas; }, render: function (e) { return h('span', { class: 'mono' }, T.numero(e.ind.turmas)); } },
          { chave: 'freq', rotulo: 'Frequência', num: true, valor: function (e) { return e.ind.frequencia_periodo; }, render: function (e) { return h('span', { class: 'mono' }, T.percentual(e.ind.frequencia_periodo)); } },
          { chave: 'direcao', rotulo: 'Direção', valor: function (e) { return e.direcao ? e.direcao.nome : ''; }, render: function (e) { return e.direcao ? e.direcao.nome : h('span', { class: 'td-sec' }, '—'); } },
          { chave: 'situacao', rotulo: 'Situação', valor: function (e) { return e.situacao; }, render: function (e) { return ui.selo('escola', e.situacao, { sm: true }); } },
          { chave: 'acoes', rotulo: 'Ações', sr: true, classeTd: 'td-acoes', render: function (e) { return h('a', { class: 'btn-secondary btn-sm', href: '#/secretaria/escolas/' + e.id, 'aria-label': 'Detalhe de ' + e.nome_curto }, 'Detalhe'); } }
        ] });

      return h('section', { class: 'view view-sec-escolas' },
        P.cabecalho({ eyebrow: S.eyebrow(ctx), titulo: 'Escolas', sub: 'Unidades da rede com etapa de atendimento, turnos, capacidade e ocupação, frequência do período e direção. Busque, filtre e abra o detalhe para ir à visão da escola.' }),
        S.faixa([
          S.stat('school', 'c-rede', 'Escolas', T.numero(t.escolas), S.plural(todas.filter(function (e) { return e.zona === 'rural'; }).length, 'unidade rural', 'unidades rurais')),
          S.stat('person', 'c-aluno', 'Estudantes', T.numero(t.estudantes), 'Matrícula ativa em toda a rede'),
          S.stat('meeting_room', 'c-oper', 'Vagas', T.numero(t.capacidade), 'Ocupação de ' + T.percentual(100 * t.estudantes / t.capacidade) + ' · ' + T.numero(t.capacidade - t.estudantes) + ' vagas livres'),
          S.stat('class', 'c-rede', 'Turmas', T.numero(t.turmas), 'Em ' + T.listaTurnos(['manha', 'tarde', 'noite']).toLowerCase())
        ]),
        h('div', { class: 'row sec-barra' }, filtros.el, limpar),
        P.card(null, tabela.el, { classe: 'card-tabela' }),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
})(window.BFCO);
