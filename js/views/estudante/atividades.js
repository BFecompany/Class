/* js/views/estudante/atividades.js — E2 "Atividades" (#/estudante/atividades; PLANO §3.7): todas as atividades publicadas
   da turma visíveis ao estudante, com filtro por situação da própria entrega e busca. Sem comparação com colegas. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes;
  var FILTROS = [{ chave: 'todas', rotulo: 'Todas' }, { chave: 'pendente', rotulo: 'Pendentes', icone: 'pending' }, { chave: 'entregue', rotulo: 'Entregues', icone: 'check_circle' }, { chave: 'devolvida', rotulo: 'Devolvidas', icone: 'grading' }];

  function casaFiltro(a, f) {
    if (f === 'todas') { return true; }
    if (f === 'pendente') { return a.situacaoEntrega === 'pendente' || a.situacaoEntrega === 'atrasada'; }
    if (f === 'entregue') { return a.situacaoEntrega === 'entregue' || a.situacaoEntrega === 'em_revisao'; }
    return a.situacaoEntrega === f;
  }

  BFCO.views.estudante.atividades = {
    titulo: function () { return 'Atividades'; },
    descricao: 'Lista completa das atividades da turma, com a situação da sua entrega. Filtre por pendentes, entregues ou devolvidas.',
    tabelas: ['atividades', 'entregas', 'notificacoes'],
    render: function (ctx) {
      var local = ctx.local;
      local.filtro = local.filtro || 'todas';
      local.busca = local.busca || '';
      var ud = q.usuarioDemoAtual(), estId = ud ? ud.ref_id : ctx.store.get('personaEstudante');
      var tb = q.turmaDoEstudante(estId), turma = tb ? q.turma(tb.id) : null;
      var todas = q.atividadesEstudante(estId).slice().sort(function (a, b) {
        var pa = a.prazo >= D.HOJE ? 0 : 1, pb = b.prazo >= D.HOJE ? 0 : 1;
        if (pa !== pb) { return pa - pb; }
        return pa === 0 ? (a.prazo < b.prazo ? -1 : 1) : (a.prazo > b.prazo ? -1 : 1);
      });
      var contagens = { todas: todas.length };
      FILTROS.slice(1).forEach(function (f) { contagens[f.chave] = todas.filter(function (a) { return casaFiltro(a, f.chave); }).length; });
      var lista = h('div', { class: 'atv-lista', role: 'list', 'aria-live': 'polite' });
      function refazer() {
        var itens = todas.filter(function (a) { return casaFiltro(a, local.filtro) && (!local.busca || ui.filtros.casa(a.titulo + ' ' + (a.disciplina ? a.disciplina.nome : ''), local.busca)); });
        BFCO.dom.limpar(lista);
        if (!itens.length) { lista.appendChild(P.vazio({ icone: 'assignment', titulo: 'Nenhuma atividade aqui', texto: 'Ajuste o filtro ou a busca.' })); return; }
        itens.forEach(function (a) {
          var nova = !!q.notificacaoNaoLida('estudante', estId, 'atividades', a.id);
          var prazo = a.prazo ? (a.prazo === D.HOJE ? 'Entrega hoje' : (a.prazo < D.HOJE ? 'Prazo em ' + D.fmtCurta(a.prazo) : 'Até ' + D.fmtDiaSemanaCurto(a.prazo) + ' ' + D.fmtCurta(a.prazo))) : 'Sem prazo';
          lista.appendChild(h('a', { class: 'atv-card', role: 'listitem', href: '#/estudante/atividades/' + a.id },
            ui.cti('assignment', 'c-pedag', { tam: 'sm' }),
            h('span', { class: 'atv-corpo' }, h('span', { class: 'atv-titulo' }, a.titulo), h('span', { class: 'atv-meta' }, (a.disciplina ? a.disciplina.nome : '') + ' · ' + T.rotulo('tipoAtividade', a.tipo) + ' · ' + prazo)),
            h('span', { class: 'atv-selos' }, nova ? ui.pill('Nova', { tom: 'info', icone: 'fiber_new', sm: true }) : null, ui.selo('entrega', a.situacaoEntrega, { sm: true }))));
        });
      }
      refazer();
      var filtros = ui.filtros({
        busca: { valor: local.busca, placeholder: 'Buscar atividade', rotulo: 'Buscar atividade', aoMudar: function (t) { local.busca = t; refazer(); } },
        chips: FILTROS.map(function (f) { return Object.assign({ contagem: contagens[f.chave] }, f); }), ativo: local.filtro, rotuloChips: 'Filtrar pela situação da entrega',
        aoEscolher: function (c) { local.filtro = c; refazer(); }
      });
      return h('section', { class: 'view view-est-atividades' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, turma ? turma.nome : ''), titulo: 'Atividades', sub: 'Tudo o que a escola publicou para a sua turma. Cada card mostra a situação da sua entrega.' }),
        filtros.el,
        lista,
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
})(window.BFCO);
