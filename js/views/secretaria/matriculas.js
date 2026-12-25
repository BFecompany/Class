/* js/views/secretaria/matriculas.js — S5 Matrículas e movimentações (#/secretaria/matriculas; PLANO §3.3, §6 E9a;
   CTX §5.2): matrículas novas, transferências e remanejamentos do período, com o que está "a revisar", e a ocupação por
   unidade. Visão da rede: os registros NÃO identificam estudantes; o detalhe nominal fica na escola. Unidades em ordem
   alfabética (sem ranking). Só leitura. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q;
  var P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, S = BFCO.views.secretaria.comum;
  var TIPOS = ['matricula', 'transferencia', 'remanejamento'];
  var ICONE = { matricula: 'person_add', transferencia: 'swap_horiz', remanejamento: 'sync_alt' };

  BFCO.views.secretaria.matriculas = {
    titulo: function () { return 'Matrículas e movimentações'; },
    tabelas: ['movimentacoes', 'indicadores_escola'],
    render: function (ctx) {
      var local = ctx.local;
      local.filtro = local.filtro || 'todas'; local.unidade = local.unidade || ''; local.tab = local.tab || {}; local.tabOc = local.tabOc || {};
      var geral = q.movimentacoesResumo(), escolas = q.escolasRede();
      function filtrar() {
        return geral.lista.filter(function (m) {
          return (local.filtro === 'todas' || (local.filtro === 'a_revisar' ? m.situacao === 'a_revisar' : m.tipo === local.filtro)) && (!local.unidade || m.escola_origem_id === local.unidade || m.escola_destino_id === local.unidade);
        });
      }
      function resumo(l) { return S.plural(l.length, 'movimentação', 'movimentações') + (l.length !== geral.total ? ' no filtro' : ''); }
      function unidade(e, vazio) { return e ? S.linkEscola(e) : h('span', { class: 'td-sec' }, vazio); }
      var lista = filtrar();
      var tabela = ui.tabela({ caption: 'Movimentações de matrícula na rede', estado: local.tab, porPagina: 10, selo: true, unidade: 'movimentações', linhas: lista, idLinha: function (m) { return m.id; },
        vazio: { icone: 'swap_horiz', titulo: 'Nenhuma movimentação neste filtro', texto: 'Troque o tipo ou a unidade para ver outros registros.' },
        colunas: [
          { chave: 'tipo', rotulo: 'Tipo', valor: function (m) { return TIPOS.indexOf(m.tipo); }, render: function (m) { return ui.pill(T.rotulo('tipoMovimentacao', m.tipo), { sm: true, icone: ICONE[m.tipo] }); } },
          { chave: 'origem', rotulo: 'Origem', valor: function (m) { return m.origem ? m.origem.nome_curto : ''; }, render: function (m) { return unidade(m.origem, 'nova matrícula na rede'); } },
          { chave: 'destino', rotulo: 'Destino', valor: function (m) { return m.destino ? m.destino.nome_curto : ''; }, render: function (m) { return m.tipo === 'remanejamento' ? h('span', { class: 'td-sec' }, 'mesma unidade · troca de turma') : unidade(m.destino, '—'); } },
          { chave: 'data', rotulo: 'Data', valor: function (m) { return m.data; }, render: function (m) { return h('span', { class: 'mono' }, D.fmtCurta(m.data)); } },
          { chave: 'situacao', rotulo: 'Situação', valor: function (m) { return m.situacao; }, render: function (m) { return ui.selo('movimentacao', m.situacao, { sm: true }); } }
        ] });
      function aplicar() { var l = filtrar(); tabela.atualizar(l); filtros.resumo(resumo(l)); }
      var filtros = ui.filtros({ chips: [{ chave: 'todas', rotulo: 'Todas', contagem: geral.total }].concat(TIPOS.map(function (t) { return { chave: t, rotulo: T.rotulo('tipoMovimentacao', t), icone: ICONE[t], contagem: geral.porTipo[t] || 0 }; })).concat([{ chave: 'a_revisar', rotulo: 'A revisar', icone: 'pending', contagem: geral.aRevisar }]),
        ativo: local.filtro, rotuloChips: 'Filtrar movimentações', aoEscolher: function (c) { local.filtro = c; aplicar(); },
        selects: [{ chave: 'unidade', rotulo: 'Unidade', valor: local.unidade, opcoes: [{ valor: '', rotulo: 'Todas as unidades' }].concat(escolas.map(function (e) { return { valor: e.id, rotulo: e.nome_curto }; })), aoMudar: function (v) { local.unidade = v; aplicar(); } }],
        resumo: resumo(lista) });
      var tot = q.totaisRede();
      var ocupacao = ui.tabela({ caption: 'Matrículas e ocupação por unidade', estado: local.tabOc, porPagina: 10, linhas: escolas.filter(function (e) { return e.ind; }), unidade: 'unidades', vazio: { icone: 'school', titulo: 'Sem unidades' },
        colunas: [
          { chave: 'escola', rotulo: 'Unidade', ordenavel: false, render: function (e) { return S.linkEscola(e); } },
          { chave: 'estudantes', rotulo: 'Estudantes', num: true, ordenavel: false, render: function (e) { return h('span', { class: 'mono' }, T.numero(e.ind.estudantes)); } },
          { chave: 'capacidade', rotulo: 'Capacidade', num: true, ordenavel: false, render: function (e) { return h('span', { class: 'mono' }, T.numero(e.ind.capacidade)); } },
          { chave: 'ocupacao', rotulo: 'Ocupação', ordenavel: false, render: function (e) { return S.propCelula(e.ind.estudantes, e.ind.capacidade, 'Ocupação de ' + e.nome_curto, T.percentual(e.ind.ocupacaoPct)); } },
          { chave: 'mov', rotulo: 'Movimentações', num: true, ordenavel: false, render: function (e) { var m = q.movimentacoesResumo(e.id); return h('span', null, h('span', { class: 'mono' }, String(m.total)), m.aRevisar ? h('span', { class: 'td-sec' }, ' · ' + m.aRevisar + ' a revisar') : null); } }
        ] });
      return h('section', { class: 'view view-secretaria-matriculas' },
        P.cabecalho({ eyebrow: S.eyebrow(ctx), titulo: 'Matrículas e movimentações', sub: 'Entradas na rede, transferências entre unidades e remanejamentos de turma no período, com o que aguarda revisão.' }),
        S.faixa([
          G.stat('groups', 'c-aluno', 'Estudantes matriculados', T.numero(tot.estudantes), 'em ' + tot.escolas + ' unidades'),
          G.stat('person_add', 'c-aluno', 'Matrículas novas', geral.porTipo.matricula || 0, 'no período'),
          G.stat('swap_horiz', 'c-rede', 'Transferências', geral.porTipo.transferencia || 0, 'entre unidades da rede'),
          G.stat('sync_alt', 'c-rede', 'Remanejamentos', geral.porTipo.remanejamento || 0, 'troca de turma na mesma unidade'),
          G.stat('pending', 'c-rede', 'A revisar', geral.aRevisar, 'aguardam conferência da secretaria', { warn: geral.aRevisar > 0 })
        ], { nota: 'período ilustrativo' }),
        P.card('Movimentações do período', h('div', { class: 'stack' }, filtros.el, tabela.el), { icone: 'swap_horiz', familia: 'c-rede', sub: 'Registros sem identificação de estudante na visão da rede' }),
        P.card('Matrículas e ocupação por unidade', ocupacao.el, { icone: 'meeting_room', familia: 'c-oper', sub: 'Ordem alfabética · sem classificação de unidades', semPadding: true, classe: 'card-tabela' }),
        G.callout(null, 'lock', 'Visão agregada', 'A Secretaria vê quantidade, tipo, unidades e situação. O nome do estudante, os documentos e o histórico ficam com a secretaria escolar da unidade, que conclui a revisão.'),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: {}
  };
})(window.BFCO);
