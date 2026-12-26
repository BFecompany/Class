/* js/views/familia/plano-apoio.js — F15 "Plano de apoio" (#/familia/plano-de-apoio; PLANO §3.10, §6 E11b; CTX §22.3):
   a família do estudante com PEI vê, em linguagem simples, o que a escola combinou: o que ajuda no dia a dia, o AEE, as
   metas e como está indo cada uma, e quando o plano será revisto. A evolução que o Professor (P9) ou a Gestão (G18)
   registra aparece aqui. Só leitura, só para quem tem vínculo autorizado com o estudante; sem PEI, a tela não aparece no
   menu. "Ouvir o plano" lê o resumo com a voz do aparelho; com Libras ligado, aparece o quadro ilustrativo. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db;
  var P = BFCO.views.comum.partes, I = BFCO.views.comum.inclusao;

  function responsavelAtual() { var ud = q.usuarioDemoAtual(); return ud ? ud.ref_id : 'resp-001'; }
  function fala(p) {
    var partes = ['Plano de apoio de ' + p.estudante.nome + '.'];
    if (p.apoios.length) { partes.push('O que ajuda na escola: ' + p.apoios.map(function (a) { return a.orientacao; }).join(' ')); }
    p.metas.forEach(function (m, i) {
      partes.push('Meta ' + (i + 1) + ': ' + (m.descricao_simples || m.descricao) + ' Situação: ' + T.situacao('metaPei', m.situacao).rotulo + '.' + (m.ultimo ? ' Último registro: ' + m.ultimo.texto : ''));
    });
    if (p.revisao_em) { partes.push('Próxima conversa sobre o plano: ' + D.fmtExtensa(p.revisao_em) + '.'); }
    return partes.join(' ');
  }

  BFCO.views.familia.planoApoio = {
    titulo: function () { return 'Plano de apoio'; },
    descricao: 'Plano de apoio (PEI) do estudante selecionado, em linguagem simples: o que ajuda, metas, evolução registrada pela escola e próxima revisão. Só leitura.',
    tabelas: ['peis', 'pei_metas', 'pei_registros', 'apoios_estudante', 'atendimentos_aee'],
    render: function (ctx) {
      var respId = responsavelAtual(), estId = ctx.store.get('estudanteFamiliaId'), est = q.estudante(estId);
      var p = est && q.vinculoAutorizado(respId, estId) && q.temPlanoDeApoio(estId) ? q.peiDoEstudante(estId) : null;
      if (!p) {
        return h('section', { class: 'view view-fam-plano' }, P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, est ? est.nome : ''), titulo: 'Plano de apoio' }),
          P.vazio({ icone: 'diversity_3', titulo: 'Sem plano de apoio', texto: 'Não há plano de apoio registrado para o estudante selecionado.', acao: { rotulo: 'Voltar ao início', href: '#/familia' } }));
      }
      // abrir a tela marca como lidos os avisos de evolução
      p.metas.forEach(function (m) { m.registros.forEach(function (r) { P.lerNotificacao('responsavel', respId, 'pei_registros', r.id); }); });
      var sala = p.atendimentos[0] ? p.atendimentos[0].sala : null;
      var resumo = P.card('Resumo', h('div', { class: 'stack' },
        P.dl([
          ['Situação', ui.selo('pei', p.situacao, { sm: true })],
          ['Período', p.periodo ? p.periodo.nome : null],
          ['Professor(a) de AEE', p.aee ? p.aee.nome : null],
          ['AEE', p.atendimentos.length ? I.aeeTexto(p.atendimentos) + (sala ? ' · ' + sala.nome : '') : null],
          ['Próxima conversa', p.revisao_em ? D.fmtExtensa(p.revisao_em) : 'A escola vai combinar a data com você'],
          ['Sua participação', p.familia_participou ? 'Você participou da elaboração do plano' : 'A escola vai chamar você para montar o plano']
        ]),
        p.detalhado ? h('div', { class: 'leitura-apoio' }, ui.ouvir.botao(function () { return fala(p); }, { chave: 'plano-' + p.id, rotulo: 'Ouvir o plano' })) : null,
        BFCO.a11y.pref('libras') ? ui.librasQuadro() : null),
        { icone: 'diversity_3', familia: 'c-aluno', sub: est.nome + (p.turma ? ' · ' + p.turma.nome : '') });

      return h('section', { class: 'view view-fam-plano' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, est.nome + (p.turma ? ' · ' + p.turma.escola.nome_curto : '')), titulo: 'Plano de apoio', sub: 'O que a escola combinou com você para apoiar ' + est.nome + ', e como está indo.' }),
        resumo,
        P.card('O que ajuda na escola', I.apoiosLista(p.apoios, 'O que ajuda ' + est.nome + ' na escola'), { icone: 'volunteer_activism', familia: 'c-aluno', sub: 'Combinados do dia a dia' }),
        p.detalhado
          ? h('section', { class: 'meta-pei-lista', 'aria-label': 'Metas do plano' }, h('h2', { class: 'mais-titulo' }, 'Metas'), p.metas.map(function (m) { return I.metaCartao(m, { simples: true }); }))
          : h('div', { class: 'callout info' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'Plano em elaboração'), h('p', null, 'As metas ainda serão combinadas com você. A escola avisa quando o plano estiver pronto.'))),
        h('div', { class: 'det-acoes' }, h('a', { class: 'btn-secondary', href: '#/familia/diario' }, ui.icone('edit_note'), 'Abrir o diário casa–escola')),
        h('div', { class: 'callout' }, ui.icone('lock'), h('div', null, h('span', { class: 'callout-k' }, 'Quem vê este plano'), h('p', null, 'Você e a equipe da escola que acompanha ' + est.nome + '. A turma e as outras famílias não veem.'))),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
})(window.BFCO);
