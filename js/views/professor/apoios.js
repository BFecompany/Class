/* js/views/professor/apoios.js — P9 "Apoios da turma" (#/professor/apoios; PLANO §3.10, §6 E11b; CTX §22.3, §22.7):
   orientações práticas dos estudantes da turma em uso com plano de apoio (o que ajuda no dia a dia), metas do PEI com
   "Registrar evolução" e o diário casa–escola. É a única tela do Professor que diz quem tem plano de apoio: diário de
   classe, chamada, listas e a página de atividades continuam sem marcação. Tela de uso individual (aviso no topo).
   Só o professor que leciona na turma vê. Escritas confirmam "na demonstração". Nenhum .btn-primary na página. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q;
  var P = BFCO.views.comum.partes, I = BFCO.views.comum.inclusao;

  function cartao(item, profId) {
    var est = item.estudante, pei = item.pei, diario = q.diarioCasaEscola(est.id);
    var metas = pei && pei.detalhado ? h('div', { class: 'meta-pei-lista' }, pei.metas.map(function (m) {
      var id = 'apoio-evo-' + m.id;
      return I.metaCartao(m, { limite: 2, acao: h('button', { type: 'button', class: 'btn-secondary btn-sm', id: id, 'aria-haspopup': 'dialog', 'aria-label': 'Registrar evolução de ' + est.nome + ' em ' + T.rotulo('areaMeta', m.area), onclick: function (ev) { I.abrirEvolucao(ev.currentTarget, m, { autorId: profId, idRefoco: id, estudante: est }); } }, ui.icone('trending_up'), 'Registrar evolução') });
    })) : h('p', { class: 'small txt-3' }, pei ? (pei.situacao === 'em_elaboracao' ? 'PEI em elaboração: as metas serão combinadas com a família e o(a) professor(a) de AEE.' : 'Metas do PEI não detalhadas na demonstração.') : 'Sem PEI registrado.');
    var idDce = 'apoio-dce-' + est.id;
    return P.card(est.nome, h('div', { class: 'stack apoio-corpo' },
      h('div', { class: 'det-sec' }, h('h3', { class: 'det-h' }, 'O que ajuda'), I.apoiosLista(item.apoios, 'O que ajuda ' + est.nome)),
      pei && pei.atendimentos.length ? P.dl([['AEE no contraturno', I.aeeTexto(pei.atendimentos)], ['Professor(a) de AEE', pei.aee ? pei.aee.nome : null], ['Próxima revisão do PEI', pei.revisao_em ? D.fmtCurta(pei.revisao_em) : null]]) : null,
      h('div', { class: 'det-sec' }, h('h3', { class: 'det-h' }, 'Metas do PEI'), metas),
      pei && pei.detalhado ? h('div', { class: 'det-sec' }, h('h3', { class: 'det-h' }, 'Diário casa–escola'),
        h('div', { class: 'det-acoes' }, h('button', { type: 'button', class: 'btn-secondary btn-sm', id: idDce, 'aria-haspopup': 'dialog', 'aria-label': 'Novo registro no diário casa–escola de ' + est.nome, onclick: function (ev) { I.abrirDiario(ev.currentTarget, { estudante: est, autorTipo: 'escola', autorId: profId, idRefoco: idDce }); } }, ui.icone('add'), 'Novo registro')),
        I.diarioLista(diario.slice(0, 3), { meuTipo: 'escola', rotulo: 'Últimos registros do diário casa–escola de ' + est.nome }),
        diario.length > 3 ? h('p', { class: 'small txt-3' }, 'Mostrando os 3 mais recentes de ' + diario.length + '.') : null) : null),
      { icone: 'diversity_3', familia: 'c-aluno', sub: 'Estudante com plano de apoio', acoes: pei ? ui.selo('pei', pei.situacao, { sm: true }) : null, classe: 'card-apoio' });
  }

  BFCO.views.professor.apoios = {
    titulo: function () { return 'Apoios da turma'; },
    tabelas: ['apoios_estudante', 'peis', 'pei_metas', 'pei_registros', 'diario_casa_escola', 'atendimentos_aee'],
    render: function (ctx) {
      var ud = q.usuarioDemoAtual(), profId = ud ? ud.ref_id : 'prof-01';
      var turmaId = ctx.store.get('turmaId'), turma = q.turma(turmaId);
      var minha = q.turmasDoProfessor(profId).some(function (t) { return t.id === turmaId; });
      var lista = minha ? q.apoiosDaTurma(turmaId) : [];
      // abrir a tela marca como lidos os avisos de novo registro da família (o sino não leva nome de estudante)
      lista.forEach(function (item) { q.diarioCasaEscola(item.estudante.id).forEach(function (r) { P.lerNotificacao('profissional', profId, 'diario_casa_escola', r.id); }); });
      return h('section', { class: 'view view-prof-apoios' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, turma ? turma.nome + ' · ' + turma.escola.nome_curto : ''), titulo: 'Apoios da turma', sub: 'O que ajuda cada estudante da turma em uso que tem plano de apoio, e as metas que você acompanha.' }),
        I.calloutRestrito('Tela de uso individual: não projete para a turma. Só você e a equipe de apoio veem estas orientações. Diário de classe, chamada e listas continuam sem nenhuma marcação.'),
        lista.length ? h('div', { class: 'apoio-grade' }, lista.map(function (item) { return cartao(item, profId); }))
          : P.vazio({ icone: 'diversity_3', titulo: minha ? 'Nenhum plano de apoio nesta turma' : 'Turma fora das suas aulas', texto: minha ? 'Nenhum estudante desta turma tem plano de apoio registrado.' : 'Você só vê os apoios das turmas em que leciona.' }),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios + ' · a plataforma registra o apoio, nunca o motivo'));
    },
    acoes: {}
  };
})(window.BFCO);
