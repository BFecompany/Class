/* js/views/estudante/agenda.js — E4 "Agenda" (#/estudante/agenda; PLANO §3.7; CTX §9): aulas do dia (grade oficial da turma)
   e compromissos do estudante (entregas, avaliações, eventos). Kids vê um dia por vez, com cartões maiores; Future abre
   na semana, com a grade de aulas por dia. Entrega de atividade abre o detalhe da atividade (E3). Só leitura;
   eventos só da equipe ou só das famílias não aparecem. Estado (modo, data) em ctx.local. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes;

  function estudanteAtual(ctx) { var ud = q.usuarioDemoAtual(); return ud ? ud.ref_id : ctx.store.get('personaEstudante'); }
  function maiuscula(s) { return s.replace(/^./, function (c) { return c.toUpperCase(); }); }
  function itensDoEstudante(turmaId, de, ate) {
    return q.agendaTurma(turmaId, de, ate).filter(function (i) {
      if (i.publico === 'equipe' || i.publico === 'familias') { return false; }
      return !(i.atividade && !i.atividade.visivel_estudante);
    });
  }
  function hrefItem(i) { return i.atividade_id && i.atividade && i.atividade.situacao === 'publicada' ? '#/estudante/atividades/' + i.atividade_id : null; }

  BFCO.views.estudante.agenda = {
    titulo: function () { return 'Agenda'; },
    descricao: 'Aulas do dia pela grade oficial da turma e os compromissos do estudante: entregas, avaliações e eventos. Kids vê um dia por vez; Future, a semana inteira.',
    tabelas: ['eventos', 'atividades', 'horarios'],
    render: function (ctx) {
      var local = ctx.local, estId = estudanteAtual(ctx), kids = P.eKids(estId);
      if (local._est !== estId) { local._est = estId; local.modo = kids ? 'dia' : 'semana'; local.data = D.HOJE; }
      var tb = q.turmaDoEstudante(estId), turma = tb ? q.turma(tb.id) : null;
      if (!turma) { return h('section', { class: 'view' }, P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def), titulo: 'Agenda' }), P.vazio({ icone: 'event', titulo: 'Sem turma nesta demonstração' })); }
      var grade = q.gradeDaTurma(turma.id);

      var corpo = h('div', { class: 'view-corpo' }), tituloNav = h('h2', { class: 'ag-nav-titulo', 'aria-live': 'polite' }), btnHoje = h('button', { type: 'button', class: 'btn-secondary btn-sm', 'data-acao': 'hoje' }, 'Hoje');
      function aulasDoDia(data) {
        var dia = grade.dias[D.diaSemana(data)] || {};
        return grade.slots.map(function (s) { return dia[s.ordem] ? { slot: s, hr: dia[s.ordem] } : null; }).filter(Boolean);
      }
      function blocoDia(data, itens, comTitulo) {
        var letivo = D.diaLetivo(data), aulas = letivo ? aulasDoDia(data) : [];
        var filhos = [];
        if (comTitulo) {
          filhos.push(h('h3', { class: 'ag-dia-hd' }, h('span', { class: 'ag-dia-num' }, String(parseInt(data.slice(8, 10), 10))), h('span', { class: 'ag-dia-txt' }, maiuscula(D.fmtDiaSemanaCurto(data)) + ' · ' + D.fmtDiaMes(data) + (data === D.HOJE ? ' · hoje' : ''))));
        }
        if (itens.length) {
          filhos.push(h('div', { class: 'lista-simples' }, itens.map(function (i) { return P.itemAgenda(i, { href: hrefItem(i), descricao: kids ? false : undefined }); })));
        }
        if (aulas.length) {
          filhos.push(h('ol', { class: 'aulas' + (kids ? ' lg' : ''), 'aria-label': 'Aulas de ' + D.fmtExtensa(data) }, aulas.map(function (a) {
            return h('li', { class: 'aula' }, h('span', { class: 'aula-hora mono' }, a.slot.inicio), ui.cti('menu_book', 'c-pedag', { tam: 'sm' }), h('span', { class: 'aula-nome' }, a.hr.disciplina ? a.hr.disciplina.nome : 'Aula'), h('span', { class: 'aula-fim mono' }, 'até ' + a.slot.fim));
          })));
        } else if (!letivo) {
          filhos.push(h('p', { class: 'small txt-3' }, D.feriado(data) || 'Sem aula neste dia.'));
        } else if (!itens.length) {
          filhos.push(h('p', { class: 'small txt-3' }, 'Nada marcado.'));
        }
        return h('section', { class: 'ag-dia est-dia' + (data === D.HOJE ? ' is-hoje' : ''), 'aria-label': D.fmtExtensa(data) }, filhos);
      }
      function desenhar() {
        var no, de, ate;
        if (local.modo === 'dia') { de = ate = local.data; tituloNav.textContent = D.fmtExtensa(local.data); }
        else { de = D.inicioSemana(local.data); ate = D.fimSemana(local.data); tituloNav.textContent = 'Semana de ' + D.fmtCurta(de) + ' a ' + D.fmtCurta(ate); }
        btnHoje.hidden = D.entre(D.HOJE, de, ate);
        var itens = itensDoEstudante(turma.id, de, ate), porDia = {};
        itens.forEach(function (i) { var d = D.soData(i.inicio); (porDia[d] = porDia[d] || []).push(i); });
        if (local.modo === 'dia') { no = blocoDia(local.data, porDia[local.data] || [], false); }
        else { no = h('div', { class: 'ag-dias' }, D.diasDaSemana(local.data).map(function (d) { return blocoDia(d, porDia[d] || [], true); })); }
        var aviso = grade.vazia ? h('div', { class: 'callout' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'Grade de aulas não cadastrada'), h('p', null, 'A grade de horários de ' + turma.nome + ' não está cadastrada nesta demonstração. Entregas, avaliações e eventos aparecem normalmente.'))) : null;
        BFCO.dom.limpar(corpo);
        if (aviso) { corpo.appendChild(aviso); }
        corpo.appendChild(no);
      }
      local._desenhar = desenhar;
      desenhar();
      var seg = ui.seg({ sm: !kids, rotulo: 'Período', valor: local.modo, opcoes: [{ valor: 'dia', rotulo: 'Dia' }, { valor: 'semana', rotulo: 'Semana' }], aoTrocar: function (v) { local.modo = v; desenhar(); } });
      var nav = h('div', { class: 'ag-nav', role: 'group', 'aria-label': 'Navegar no período' },
        h('button', { type: 'button', class: 'btn-icon', 'aria-label': 'Período anterior', 'data-acao': 'anterior' }, ui.icone('chevron_left')),
        tituloNav,
        h('button', { type: 'button', class: 'btn-icon', 'aria-label': 'Próximo período', 'data-acao': 'proximo' }, ui.icone('chevron_right')),
        btnHoje);

      return h('section', { class: 'view view-est-agenda' + (kids ? ' is-kids' : '') },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, turma.nome), titulo: 'Agenda', sub: kids ? 'Suas aulas e o que tem para entregar.' : 'Aulas da grade oficial, entregas, avaliações e eventos da turma e da escola.', direita: seg.el }),
        nav,
        corpo,
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: {
      anterior: function (ev, el, ctx) { var l = ctx.local; l.data = D.somarDias(l.data, l.modo === 'dia' ? -1 : -7); l._desenhar(); },
      proximo: function (ev, el, ctx) { var l = ctx.local; l.data = D.somarDias(l.data, l.modo === 'dia' ? 1 : 7); l._desenhar(); },
      hoje: function (ev, el, ctx) { ctx.local.data = D.HOJE; ctx.local._desenhar(); var t = document.querySelector('.view-est-agenda .ag-nav-titulo'); if (t) { BFCO.dom.focoSeguro(t); } }
    }
  };
})(window.BFCO);
