/* js/views/estudante/portfolio.js — E10 "Portfólio" (#/estudante/portfolio; PLANO §3.7, §6 E9b; CTX §9): trabalhos que o
   estudante guardou, em duas seções separadas: os da escola (origem em uma atividade de um componente oficial) e os da
   BF&CO. Academy (formação complementar). PRIVADO: só o próprio estudante vê; não há página pública, link de
   compartilhamento, curtida, comentário nem comparação com colegas. Só leitura: nenhum arquivo existe na demonstração.
   Item da Academy nunca entra em nota, frequência ou histórico (CLAUDE.md regra 1). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes;

  function item(it, kids) {
    var academy = it.origem === 'academy';
    var origem = academy ? (it.curso ? 'Curso: ' + it.curso.titulo : 'BF&CO. Academy') : ((it.disciplina ? it.disciplina.nome + ' · ' : '') + (it.atividade ? it.atividade.titulo : 'Atividade da escola'));
    return h('li', { class: 'atv-card' + (kids ? ' lg' : '') }, ui.cti(academy ? 'workspace_premium' : 'assignment', 'c-pedag', { tam: 'sm' }),
      h('span', { class: 'atv-corpo' }, h('span', { class: 'atv-titulo' }, it.titulo), h('span', { class: 'atv-meta' }, origem + ' · guardado em ' + D.fmtCurta(it.data))),
      h('span', { class: 'atv-selos' }, ui.pill(academy ? T.avisos.formacao : 'Escola', { sm: true, tom: academy ? 'nv' : '', icone: academy ? 'workspace_premium' : 'school' })));
  }
  function secao(titulo, sub, itens, vazio, kids) {
    return h('div', { class: 'mais-bloco' }, h('h2', { class: 'mais-titulo' }, titulo), sub ? h('p', { class: 'small txt-3' }, sub) : null,
      itens.length ? h('ul', { class: 'atv-lista port-lista', 'aria-label': titulo }, itens.map(function (it) { return item(it, kids); })) : h('p', { class: 'small txt-3' }, vazio));
  }

  BFCO.views.estudante.portfolio = {
    titulo: function () { return 'Portfólio'; },
    descricao: 'Trabalhos que o estudante guardou, da escola e da BF&CO. Academy, em seções separadas. Privado: só o próprio estudante vê.',
    tabelas: ['portfolio_itens'],
    render: function (ctx) {
      var ud = q.usuarioDemoAtual(), estId = ud ? ud.ref_id : ctx.store.get('personaEstudante');
      var kids = P.eKids(estId), tb = q.turmaDoEstudante(estId), turma = tb ? q.turma(tb.id) : null;
      var itens = q.portfolioDoEstudante(estId);
      var escola = itens.filter(function (i) { return i.origem !== 'academy'; }), academy = itens.filter(function (i) { return i.origem === 'academy'; });
      return h('section', { class: 'view view-est-portfolio' + (kids ? ' is-kids' : '') },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, turma ? turma.nome : ''), titulo: 'Portfólio', sub: kids ? 'Os trabalhos que você guardou.' : 'Os trabalhos que você escolheu guardar, da escola e da formação complementar.',
          direita: ui.pill('Privado', { tom: 'nv', icone: 'lock', sm: true }) }),
        h('div', { class: 'callout info' }, ui.icone('lock'), h('div', null, h('span', { class: 'callout-k' }, 'Só você vê'),
          h('p', null, 'O portfólio é privado. Não há página pública, link para compartilhar, curtidas nem comparação com colegas.'))),
        itens.length ? null : P.vazio({ icone: 'collections_bookmark', titulo: 'Portfólio vazio', texto: 'Quando você guardar um trabalho, ele aparece aqui.' }),
        itens.length ? secao('Trabalhos da escola', 'De atividades dos componentes curriculares.', escola, 'Nenhum trabalho da escola guardado ainda.', kids) : null,
        itens.length ? secao('BF&CO. Academy', 'Formação complementar: não altera notas, frequência nem histórico escolar.', academy, 'Nenhum projeto da Academy guardado ainda.', kids) : null,
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios + ' · nenhum arquivo existe nesta demonstração'));
    }
  };
})(window.BFCO);
