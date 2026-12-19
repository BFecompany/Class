/* js/views/professor/agenda.js — P5 "Agenda" (#/professor/agenda; PLANO §3.5): calendário semanal/mensal das turmas do
   professor (avaliações, entregas, eventos, reuniões, feriados) e lista dos próximos 14 dias. A atividade publicada aparece
   no dia do prazo. Entrega abre o detalhe da atividade (rota-janela); os demais abrem uma janela de leitura. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes;

  function abrirDetalhe(i, abridor) {
    var pt = ui.porTipo(i.tipo);
    var corpo = h('div', { class: 'det' },
      h('div', { class: 'det-topo' }, ui.cti(pt.icone, pt.familia, { tam: 'big' }),
        h('div', null, h('div', { class: 'row', style: { gap: '6px' } }, ui.pill(T.rotulo('tipoEvento', i.tipo), { sm: true, icone: pt.icone }), i.turma ? ui.pill(i.turma.nome, { sm: true, icone: 'class' }) : ui.pill(T.rotulo('escopo', i.escopo), { sm: true, icone: i.escopo === 'rede' ? 'account_balance' : 'school' })),
          h('p', { class: 'det-sub' }, D.fmtExtensa(i.inicio) + (D.soHora(i.inicio) && D.soHora(i.inicio) !== '00:00' ? ', ' + D.soHora(i.inicio) + (i.fim && D.soHora(i.fim) ? ' às ' + D.soHora(i.fim) : '') : '')))),
      P.dl([['Local', i.local], ['Público', T.rotulo('publico', i.publico)]]),
      i.descricao ? h('p', { class: 'det-texto' }, i.descricao) : null);
    var j = ui.janela.abrir({ titulo: i.titulo, icone: pt.icone, familia: pt.familia, largura: 560, corpo: corpo, abridor: abridor, rodape: h('button', { type: 'button', class: 'btn-secondary', onclick: function () { j.fechar('fechar'); } }, 'Fechar') });
    return j;
  }

  BFCO.views.professor.agenda = {
    titulo: function () { return 'Agenda'; },
    tabelas: ['eventos', 'atividades', 'reunioes'],
    render: function (ctx) {
      var local = ctx.local;
      local.cal = local.cal || { modo: 'semana', data: D.HOJE };
      var ud = q.usuarioDemoAtual(), profId = ud ? ud.ref_id : 'prof-01';
      var turma = q.turma(ctx.store.get('turmaId'));
      var itens = q.agendaProfessor(profId, '2026-02-01', '2026-12-31');
      var eventos = itens.map(function (i) {
        var e = { id: i.id, inicio: i.inicio, titulo: i.titulo + (i.turma && i.escopo === 'turma' ? ' · ' + i.turma.nome : ''), tipo: i.tipo };
        if (i.atividade_id) { e.href = '#/professor/atividades/' + i.atividade_id; } else { e.aoClicar = function (evento, ev) { abrirDetalhe(i, ev && ev.currentTarget); }; }
        return e;
      });
      var cal = ui.calendario({ estado: local.cal, eventos: eventos, rotulo: 'Agenda das turmas' });
      var proximos = itens.filter(function (i) { return D.entre(i.inicio, D.HOJE, D.somarDias(D.HOJE, 14)); }).map(function (i) {
        return P.itemAgenda(i, { href: i.atividade_id ? '#/professor/atividades/' + i.atividade_id : null, selos: [i.turma && i.escopo === 'turma' ? ui.pill(i.turma.nome, { sm: true, icone: 'class' }) : null, i.origem === 'reuniao' ? ui.selo('reuniao', i.reuniao.situacao, { sm: true }) : null] });
      });
      // itens sem link viram botões que abrem a janela de leitura
      var proximosNos = proximos.map(function (no, idx) {
        var i = itens.filter(function (x) { return D.entre(x.inicio, D.HOJE, D.somarDias(D.HOJE, 14)); })[idx];
        if (no.tagName === 'A') { return no; }
        var b = h('button', { type: 'button', class: 'ag-item ag-link', onclick: function (ev) { abrirDetalhe(i, ev.currentTarget); } });
        while (no.firstChild) { b.appendChild(no.firstChild); }
        return b;
      });
      return h('section', { class: 'view view-agenda' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, turma ? turma.escola.nome_curto : ''), titulo: 'Agenda', sub: 'Avaliações, entregas, eventos e reuniões das suas turmas. O prazo de cada atividade publicada entra aqui, na agenda da família e no portal do estudante.' }),
        P.card(null, cal.el, { classe: 'card-cal' }),
        P.card('Próximos 14 dias', proximosNos.length ? h('div', { class: 'lista-simples' }, proximosNos) : P.vazio({ icone: 'event', titulo: 'Nada nos próximos 14 dias' }), { icone: 'event', familia: 'c-com', sub: D.fmtCurta(D.HOJE) + ' a ' + D.fmtCurta(D.somarDias(D.HOJE, 14)) }),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
})(window.BFCO);
