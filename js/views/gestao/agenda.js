/* js/views/gestao/agenda.js — G7 Agenda da escola (#/gestao/agenda; PLANO §3.4, §6 E4): calendário semana/mês com os eventos
   da rede e da unidade (inclusive os de turma e as reuniões com famílias), filtros por tipo e público, lista dos próximos
   14 dias e janela de leitura (560px) com local, público e descrição. Só leitura: a agenda oficial é definida pela escola
   e pela rede; nada é criado aqui. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, db = BFCO.db;
  var TIPOS = ['reuniao', 'prova', 'entrega', 'evento', 'atendimento', 'conselho', 'feriado'];
  var PUBLICOS = ['todos', 'familias', 'estudantes', 'equipe'];

  function abrirDetalhe(i, abridor) {
    var pt = ui.porTipo(i.tipo), turma = i.turma_id ? db.get('turmas', i.turma_id) : null;
    var corpo = h('div', { class: 'det' },
      h('div', { class: 'det-topo' }, ui.cti(pt.icone, pt.familia, { tam: 'big' }),
        h('div', null, h('div', { class: 'row', style: { gap: '6px' } }, ui.pill(T.rotulo('tipoEvento', i.tipo), { sm: true, icone: pt.icone }), turma ? ui.pill(turma.nome, { sm: true, icone: 'class' }) : ui.pill(T.rotulo('escopo', i.escopo), { sm: true, icone: i.escopo === 'rede' ? 'account_balance' : 'school' }), i.reuniao ? ui.selo('reuniao', i.reuniao.situacao, { sm: true }) : null),
          h('p', { class: 'det-sub' }, D.fmtExtensa(i.inicio) + (D.soHora(i.inicio) && D.soHora(i.inicio) !== '00:00' && D.soHora(i.inicio) !== '23:59' ? ', ' + D.soHora(i.inicio) + (i.fim && D.soHora(i.fim) ? ' às ' + D.soHora(i.fim) : '') : '')))),
      P.dl([['Local', i.local], ['Público', T.rotulo('publico', i.publico)], ['Origem', i.escopo === 'rede' ? 'Calendário da rede' : (i.reuniao ? 'Reunião solicitada pela família' : 'Agenda da escola')]]),
      i.descricao ? h('p', { class: 'det-texto' }, i.descricao) : null,
      i.atividade_id ? h('a', { class: 'lnk', href: '#/gestao/turmas/' + i.turma_id }, 'Ver a turma', ui.icone('arrow_forward')) : null,
      i.reuniao ? h('a', { class: 'lnk', href: '#/gestao/comunicacao?aba=reunioes' }, 'Ver em Comunicação · Reuniões', ui.icone('arrow_forward')) : null);
    var j = ui.janela.abrir({ titulo: i.titulo, icone: pt.icone, familia: pt.familia, largura: 560, corpo: corpo, abridor: abridor, rodape: h('button', { type: 'button', class: 'btn-secondary', onclick: function () { j.fechar('fechar'); } }, 'Fechar') });
    return j;
  }

  BFCO.views.gestao.agenda = {
    titulo: function () { return 'Agenda da escola'; },
    tabelas: ['eventos', 'reunioes', 'atividades'],
    render: function (ctx) {
      var local = ctx.local, escola = G.escolaAtual(ctx), nominal = G.temNominal(escola.id);
      local.cal = local.cal || { modo: 'semana', data: D.HOJE }; local.tipos = local.tipos || []; local.publicos = local.publicos || [];
      var itens = q.agendaEscola(escola.id, '2026-02-01', '2026-12-31');
      if (nominal) {
        q.reunioesDaEscola(escola.id).forEach(function (r) {
          if (r.situacao === 'cancelada') { return; }
          itens.push({ id: 'reu:' + r.id, origem: 'reuniao', tipo: 'reuniao', titulo: 'Reunião: ' + (r.responsavel ? r.responsavel.nome : 'família') + ' com ' + (r.profissional ? r.profissional.nome : 'a escola'), descricao: (r.estudante ? 'Sobre ' + r.estudante.nome + ' · ' : '') + T.situacao('reuniao', r.situacao).rotulo, inicio: r.inicio, fim: null, local: null, publico: 'equipe', escopo: 'escola', escola_id: r.escola_id, reuniao: r });
        });
      }
      itens.sort(function (a, b) { return a.inicio < b.inicio ? -1 : 1; });
      var presentes = {};
      itens.forEach(function (i) { presentes[i.tipo] = (presentes[i.tipo] || 0) + 1; });
      function passa(i) { return (!local.tipos.length || local.tipos.indexOf(i.tipo) >= 0) && (!local.publicos.length || local.publicos.indexOf(i.publico) >= 0); }
      var filtrados = itens.filter(passa);
      var eventos = filtrados.map(function (i) { var t = i.turma_id ? db.get('turmas', i.turma_id) : null; return { id: i.id, inicio: i.inicio, titulo: i.titulo + (t && i.escopo === 'turma' ? ' · ' + t.nome : ''), tipo: i.tipo, aoClicar: function (e, ev) { abrirDetalhe(i, ev && ev.currentTarget); } }; });
      var cal = ui.calendario({ estado: local.cal, eventos: eventos, rotulo: 'Agenda de ' + escola.nome_curto });
      var fTipos = ui.filtros({ chips: TIPOS.filter(function (t) { return presentes[t]; }).map(function (t) { var pt = ui.porTipo(t); return { chave: t, rotulo: T.rotulo('tipoEvento', t), icone: pt.icone, contagem: presentes[t] }; }), multiplo: true, ativos: local.tipos, rotuloChips: 'Filtrar por tipo', aoEscolher: function (c, ativos) { local.tipos = ativos; BFCO.router.atualizar(); } });
      var fPub = ui.filtros({ chips: PUBLICOS.map(function (p) { return { chave: p, rotulo: T.rotulo('publico', p) }; }), multiplo: true, ativos: local.publicos, rotuloChips: 'Filtrar por público', aoEscolher: function (c, ativos) { local.publicos = ativos; BFCO.router.atualizar(); }, resumo: filtrados.length === itens.length ? T.numero(itens.length) + ' compromissos no ano' : T.numero(filtrados.length) + ' de ' + T.numero(itens.length) + ' compromissos' });
      var proximos = filtrados.filter(function (i) { return D.entre(i.inicio, D.HOJE, D.somarDias(D.HOJE, 14)); });
      var proximosNos = proximos.map(function (i) {
        var t = i.turma_id ? db.get('turmas', i.turma_id) : null;
        var no = P.itemAgenda(i, { selos: [i.escopo === 'rede' ? ui.pill('Rede', { sm: true, icone: 'account_balance' }) : null, t && i.escopo === 'turma' ? ui.pill(t.nome, { sm: true, icone: 'class' }) : null, ui.pill(T.rotulo('publico', i.publico), { sm: true, icone: 'group' }), i.reuniao ? ui.selo('reuniao', i.reuniao.situacao, { sm: true }) : null] });
        var b = h('button', { type: 'button', class: 'ag-item ag-link', onclick: function (ev) { abrirDetalhe(i, ev.currentTarget); } });
        while (no.firstChild) { b.appendChild(no.firstChild); }
        return b;
      });
      return h('section', { class: 'view view-gestao-agenda' },
        P.cabecalho({ eyebrow: G.eyebrow(ctx), titulo: 'Agenda da escola', sub: 'Eventos da rede e da unidade, avaliações, entregas, conselhos e reuniões com famílias. A agenda oficial é definida pela escola e pela rede; aqui ela é consultada.' }),
        P.card(null, h('div', { class: 'stack' }, h('div', { class: 'agenda-filtros' }, fTipos.el, fPub.el), cal.el), { classe: 'card-cal' }),
        h('div', { class: 'grade-2' },
          P.card('Próximos 14 dias', proximosNos.length ? h('div', { class: 'lista-simples' }, proximosNos) : P.vazio({ icone: 'event', titulo: 'Nada nos próximos 14 dias', texto: local.tipos.length || local.publicos.length ? 'Ajuste os filtros de tipo e público.' : null }), { icone: 'event', familia: 'c-com', sub: D.fmtCurta(D.HOJE) + ' a ' + D.fmtCurta(D.somarDias(D.HOJE, 14)) }),
          P.card('Como a agenda chega às pessoas', h('div', { class: 'stack' },
            G.callout('info', 'family_restroom', 'Famílias', 'Eventos públicos, entregas e avaliações da turma aparecem na agenda do aplicativo da família, com os prazos das atividades publicadas.'),
            G.callout('info', 'person', 'Estudantes', 'O portal do estudante mostra a mesma agenda da turma, sem itens restritos à equipe.'),
            nominal ? null : G.hintNominal({ complemento: 'e não lista reuniões com famílias' })), { icone: 'share', familia: 'c-com' })),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: { usarHorizonte: G.usarHorizonte }
  };
})(window.BFCO);
