/* js/views/familia/transporte.js — F10 "Transporte" (#/familia/transporte; PLANO §3.6, §6 E9b; CTX §8, §10): rota do
   estudante selecionado, com turno, horários, pontos de referência em texto e os avisos que a Gestão registra em
   `avisos_transporte` pela janela "Novo aviso" (Gestão › Transporte). SEM mapa, SEM rastreamento, SEM localização e SEM a
   lista ou o número de quem usa a rota (CLAUDE.md regra 6). Só leitura. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes;

  function responsavelAtual() { var ud = q.usuarioDemoAtual(); return ud ? ud.ref_id : 'resp-001'; }
  function semLocalizacao() {
    return h('div', { class: 'callout info' }, ui.icone('location_off'), h('div', null, h('span', { class: 'callout-k' }, 'Sem mapa e sem localização'),
      h('p', null, 'Esta tela mostra a rota, os horários previstos e os avisos da escola, em texto. Não há mapa, rastreamento do veículo nem localização de estudante.')));
  }

  BFCO.views.familia.transporte = {
    titulo: function () { return 'Transporte'; },
    descricao: 'Rota do estudante selecionado: horários, pontos de referência em texto e avisos registrados pela escola. Sem mapa e sem localização.',
    tabelas: ['rotas', 'avisos_transporte', 'estudantes'],
    render: function (ctx) {
      var respId = responsavelAtual(), estId = ctx.store.get('estudanteFamiliaId'), est = q.estudante(estId);
      if (!est || !q.vinculoAutorizado(respId, estId)) {
        return h('section', { class: 'view' }, P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def), titulo: 'Transporte' }), P.vazio({ icone: 'family_restroom', titulo: 'Nenhum estudante vinculado', texto: 'Escolha um estudante no topo da tela.' }));
      }
      var rota = q.rotaDoEstudante(estId);
      var cabecalho = P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, est.nome + (rota && rota.escola ? ' · ' + rota.escola.nome_curto : '')), titulo: 'Transporte', sub: 'Rota, horários previstos e avisos da escola.' });
      if (!rota) {
        return h('section', { class: 'view view-fam-transporte' }, cabecalho,
          P.vazio({ icone: 'directions_bus', titulo: 'Sem rota de transporte', texto: est.nome + ' não tem rota de transporte escolar registrada nesta demonstração. Para pedir o transporte, fale com a secretaria da escola.' }),
          semLocalizacao(), h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
      }
      var cardRota = P.card(rota.nome, h('div', { class: 'stack' },
        h('div', { class: 'row', style: { gap: '6px' } }, ui.selo('rota', rota.situacao, { sm: true }), ui.pill(T.rotulo('turno', rota.turno), { sm: true, icone: 'schedule' })),
        rota.situacao !== 'normal' ? h('p', { class: 'small txt-2' }, rota.situacao === 'suspensa' ? 'A rota está suspensa. Veja os avisos da escola abaixo.' : 'A rota está com alteração. Veja os avisos da escola abaixo.') : null,
        P.dl([['Saída prevista', h('span', { class: 'mono' }, rota.saida)], ['Chegada à escola', h('span', { class: 'mono' }, rota.chegada)]]),
        h('div', { class: 'det-sec' }, h('h3', { class: 'legenda' }, 'Pontos de referência'),
          h('ol', { class: 'rota-pontos' }, rota.pontos_referencia.map(function (p) { return h('li', null, p); })))),
        { icone: 'directions_bus', familia: 'c-oper', classe: 'card-rota', sub: 'Horários previstos, informados pela escola' });
      var cardAvisos = P.card('Avisos da escola', rota.avisos.length
        ? h('ul', { class: 'lista-simples', 'aria-label': 'Avisos da rota, do mais recente ao mais antigo' }, rota.avisos.map(function (a) {
          return h('li', { class: 'ag-item' }, h('span', { class: 'ag-quando mono' }, D.fmtCurta(a.data)),
            h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-desc aviso-rota-txt' }, a.texto)),
            a.data >= D.HOJE ? h('span', { class: 'ag-selos' }, ui.pill('Novo', { tom: 'info', icone: 'fiber_new', sm: true })) : null);
        }))
        : h('p', { class: 'small txt-3' }, 'Nenhum aviso registrado para esta rota.'),
        { icone: 'campaign', familia: 'c-com', sub: 'Registrados pela gestão da escola para as famílias da rota' });
      return h('section', { class: 'view view-fam-transporte' }, cabecalho,
        h('div', { class: 'grade-2 bol-grade' }, cardRota, cardAvisos),
        semLocalizacao(),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
})(window.BFCO);
