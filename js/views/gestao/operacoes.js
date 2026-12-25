/* js/views/gestao/operacoes.js — G14 Outros módulos (#/gestao/operacoes; PLANO §3.4, §6 E9a; CTX §12.4): patrimônio,
   biblioteca, espaços e reservas e serviços de apoio. Todos com o selo "Módulo planejado": a tela mostra o que está
   previsto, com registros ilustrativos e SEM ações. Nenhum botão primário, nenhum cadastro, nenhum empréstimo. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db;
  var P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, O = BFCO.views.comum.oper;
  var APOIO = [
    { icone: 'door_front', titulo: 'Portaria e acesso', texto: 'Registro de entradas, saídas antecipadas e visitantes autorizados.' },
    { icone: 'inventory_2', titulo: 'Almoxarifado', texto: 'Materiais de consumo e pedidos de reposição à Secretaria.' },
    { icone: 'cleaning_services', titulo: 'Limpeza e conservação', texto: 'Rotinas e conferência por ambiente.' },
    { icone: 'local_library', titulo: 'Empréstimos da biblioteca', texto: 'Retirada e devolução por turma, sem multa e sem ranking de leitura.' }
  ];

  function tabelaSimples(caption, linhas, colunas, vazio, estado) {
    return ui.tabela({ caption: caption, estado: estado, porPagina: 6, linhas: linhas, colunas: colunas, vazio: vazio }).el;
  }

  BFCO.views.gestao.operacoes = {
    titulo: function () { return 'Outros módulos'; },
    tabelas: ['patrimonio_itens', 'biblioteca_itens', 'reservas_espacos'],
    render: function (ctx) {
      var local = ctx.local, escola = G.escolaAtual(ctx), nominal = G.temNominal(escola.id);
      local.tabPat = local.tabPat || {}; local.tabBib = local.tabBib || {}; local.tabRes = local.tabRes || {};
      var cabecalho = P.cabecalho({ eyebrow: G.eyebrow(ctx), titulo: 'Outros módulos', sub: 'Patrimônio, biblioteca, espaços e serviços de apoio: o que está previsto para a operação da unidade.' });
      var aviso = G.callout('info', 'construction', T.avisos.moduloPlanejado, 'Estes módulos ainda não fazem parte da demonstração navegável. Os registros abaixo são ilustrativos, servem para mostrar o que cada módulo deve reunir e não têm ações. Escopo e prioridade ficam a validar com a rede.');
      if (!nominal) {
        return h('section', { class: 'view view-gestao-operacoes' }, cabecalho, aviso, G.hintNominal({ complemento: 'e não lista patrimônio, biblioteca nem reservas' }), h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
      }
      var pat = db.select('patrimonio_itens', { escola_id: escola.id }, { ordenar: 'item' }), bib = db.select('biblioteca_itens', { escola_id: escola.id }, { ordenar: 'titulo' }), res = q.reservasDaEscola(escola.id);
      var cPat = P.card('Patrimônio', tabelaSimples('Patrimônio · ' + escola.nome_curto, pat, [
        { chave: 'item', rotulo: 'Item', render: function (i) { return h('span', { class: 'tbl-link' }, i.item); } },
        { chave: 'categoria', rotulo: 'Categoria' },
        { chave: 'quantidade', rotulo: 'Quantidade', num: true, render: function (i) { return h('span', { class: 'mono' }, T.numero(i.quantidade)); } },
        { chave: 'situacao', rotulo: 'Situação', render: function (i) { return ui.selo('patrimonio', i.situacao, { sm: true }); } }
      ], { icone: 'inventory', titulo: 'Sem itens de patrimônio' }, local.tabPat), { icone: 'inventory', familia: 'c-oper', sub: 'Bens da unidade por categoria', acoes: O.seloPlanejado(), semPadding: true, classe: 'card-tabela' });
      var cBib = P.card('Biblioteca', tabelaSimples('Acervo da biblioteca · ' + escola.nome_curto, bib, [
        { chave: 'titulo', rotulo: 'Título', render: function (i) { return h('span', { class: 'tbl-link' }, i.titulo); } },
        { chave: 'tipo', rotulo: 'Tipo', render: function (i) { return ui.pill(T.rotulo('tipoBiblioteca', i.tipo), { sm: true, icone: i.tipo === 'digital' ? 'devices' : 'menu_book' }); } },
        { chave: 'disponivel', rotulo: 'Disponibilidade', valor: function (i) { return i.disponivel ? 1 : 0; }, render: function (i) { return ui.pill(i.disponivel ? 'Disponível' : 'Emprestado', { sm: true, tom: i.disponivel ? 'ok' : '', icone: i.disponivel ? 'check_circle' : 'schedule' }); } }
      ], { icone: 'local_library', titulo: 'Sem itens no acervo' }, local.tabBib), { icone: 'local_library', familia: 'c-pedag', sub: 'Acervo físico e digital · títulos fictícios', acoes: O.seloPlanejado(), semPadding: true, classe: 'card-tabela' });
      var cRes = P.card('Espaços e reservas', tabelaSimples('Reservas de espaços · ' + escola.nome_curto, res, [
        { chave: 'data', rotulo: 'Quando', valor: function (r) { return r.data + r.inicio; }, render: function (r) { return h('span', { class: 'mono' }, D.fmtCurta(r.data) + ' · ' + r.inicio + '–' + r.fim); } },
        { chave: 'sala', rotulo: 'Espaço', valor: function (r) { return r.sala.nome; }, render: function (r) { return h('span', { class: 'tbl-link' }, r.sala.nome); } },
        { chave: 'finalidade', rotulo: 'Finalidade', ordenavel: false, classeTd: 'td-texto' },
        { chave: 'prof', rotulo: 'Reservado por', valor: function (r) { return r.profissional ? r.profissional.nome : ''; }, render: function (r) { return r.profissional ? r.profissional.nome : '—'; } }
      ], { icone: 'meeting_room', titulo: 'Sem reservas' }, local.tabRes), { icone: 'meeting_room', familia: 'c-oper', sub: 'Laboratório, biblioteca e quadra', acoes: O.seloPlanejado(), semPadding: true, classe: 'card-tabela' });
      var cApoio = P.card('Serviços de apoio', h('div', { class: 'lista-simples' }, APOIO.map(function (a) {
        return h('div', { class: 'ag-item' }, ui.cti(a.icone, 'c-oper', { tam: 'sm' }), h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-titulo' }, a.titulo), h('span', { class: 'ag-desc' }, a.texto)), h('span', { class: 'ag-selos' }, ui.pill('A validar', { sm: true, icone: 'help' })));
      })), { icone: 'support_agent', familia: 'c-oper', sub: 'Ideias de escopo · nada disso existe na demonstração', acoes: O.seloPlanejado() });
      return h('section', { class: 'view view-gestao-operacoes' }, cabecalho, aviso,
        h('div', { class: 'grade-2' }, cPat, cBib, cRes, cApoio),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: { usarHorizonte: G.usarHorizonte }
  };
})(window.BFCO);
