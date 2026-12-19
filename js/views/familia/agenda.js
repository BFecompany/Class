/* js/views/familia/agenda.js — F2 "Agenda" (#/familia/agenda; PLANO §3.6, §4 item 3): compromissos do estudante
   selecionado por dia, semana ou mês, com filtros por tipo. Entregas de atividade (inclusive a recém-publicada pelo
   professor), avaliações, eventos da escola e da rede e reuniões solicitadas. Cada item abre o detalhe (rota-janela;
   no celular vira página com "Voltar"). Estado (modo, data, filtros) em ctx.local. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes;
  var TIPOS = [
    { chave: 'entrega', rotulo: 'Entregas', icone: 'assignment', tipos: ['entrega'] },
    { chave: 'prova', rotulo: 'Avaliações', icone: 'grading', tipos: ['prova'] },
    { chave: 'evento', rotulo: 'Eventos', icone: 'event', tipos: ['evento', 'atendimento', 'feriado', 'conselho'] },
    { chave: 'reuniao', rotulo: 'Reuniões', icone: 'handshake', tipos: ['reuniao'] }
  ];
  function responsavelAtual() { var ud = q.usuarioDemoAtual(); return ud ? ud.ref_id : 'resp-001'; }
  function faixa(modo, data) {
    if (modo === 'dia') { return [data, data]; }
    if (modo === 'mes') { return [D.inicioMes(data), D.fimMes(data)]; }
    return [D.inicioSemana(data), D.fimSemana(data)];
  }
  function tituloFaixa(modo, data) {
    if (modo === 'dia') { return D.fmtExtensa(data); }
    if (modo === 'mes') { return D.fmtMes(D.mesChave(data)).replace(/^./, function (c) { return c.toUpperCase(); }); }
    var f = faixa('semana', data), a = f[0], b = f[1];
    var mesA = D.MESES[D.paraDate(a).getMonth()], mesB = D.MESES[D.paraDate(b).getMonth()];
    return mesA === mesB ? parseInt(a.slice(8), 10) + ' a ' + parseInt(b.slice(8), 10) + ' de ' + mesA : parseInt(a.slice(8), 10) + ' de ' + mesA + ' a ' + parseInt(b.slice(8), 10) + ' de ' + mesB;
  }
  function mover(modo, data, delta) {
    if (modo === 'dia') { return D.somarDias(data, delta); }
    if (modo === 'semana') { return D.somarDias(data, 7 * delta); }
    var dt = D.paraDate(D.inicioMes(data)); dt.setMonth(dt.getMonth() + delta); return D.paraIso(dt);
  }

  BFCO.views.familia.agenda = {
    titulo: function () { return 'Agenda'; },
    descricao: 'Compromissos do estudante por dia, semana ou mês, com filtros por tipo. A atividade publicada pelo professor entra aqui no dia do prazo, marcada como "Nova".',
    tabelas: ['atividades', 'eventos', 'reunioes', 'notificacoes'],
    render: function (ctx) {
      var local = ctx.local;
      local.modo = local.modo || 'semana';
      local.data = local.data || D.HOJE;
      local.tipos = local.tipos || [];
      var respId = responsavelAtual(), estId = ctx.store.get('estudanteFamiliaId');
      var est = q.estudante(estId), tb = q.turmaDoEstudante(estId), turma = tb ? q.turma(tb.id) : null;
      var f = faixa(local.modo, local.data);
      var permitidos = null;
      if (local.tipos.length) { permitidos = {}; TIPOS.forEach(function (t) { if (local.tipos.indexOf(t.chave) >= 0) { t.tipos.forEach(function (x) { permitidos[x] = true; }); } }); }
      var itens = q.agendaFamilia(respId, estId, f[0], f[1]).filter(function (i) { return !permitidos || permitidos[i.tipo]; });

      var seg = ui.seg({ sm: true, rotulo: 'Período', valor: local.modo, opcoes: [{ valor: 'dia', rotulo: 'Dia' }, { valor: 'semana', rotulo: 'Semana' }, { valor: 'mes', rotulo: 'Mês' }], aoTrocar: function (v) { local.modo = v; BFCO.router.atualizar(); } });
      var nav = h('div', { class: 'ag-nav', role: 'group', 'aria-label': 'Navegar no período' },
        h('button', { type: 'button', class: 'btn-icon', 'aria-label': 'Período anterior', 'data-acao': 'anterior' }, ui.icone('chevron_left')),
        h('h2', { class: 'ag-nav-titulo', 'aria-live': 'polite' }, tituloFaixa(local.modo, local.data)),
        h('button', { type: 'button', class: 'btn-icon', 'aria-label': 'Próximo período', 'data-acao': 'proximo' }, ui.icone('chevron_right')),
        D.entre(D.HOJE, f[0], f[1]) ? null : h('button', { type: 'button', class: 'btn-secondary btn-sm', 'data-acao': 'hoje' }, 'Hoje'));
      var filtros = ui.filtros({ chips: TIPOS, ativos: local.tipos, multiplo: true, rotuloChips: 'Filtrar por tipo', aoEscolher: function (c, ativos) { local.tipos = ativos; BFCO.router.atualizar(); } });

      var porDia = {};
      itens.forEach(function (i) { var d = D.soData(i.inicio); (porDia[d] = porDia[d] || []).push(i); });
      var dias = Object.keys(porDia).sort();
      var lista = dias.length ? h('div', { class: 'ag-dias' }, dias.map(function (d) {
        return h('section', { class: 'ag-dia' + (d === D.HOJE ? ' is-hoje' : ''), 'aria-label': D.fmtExtensa(d) },
          h('h3', { class: 'ag-dia-hd' }, h('span', { class: 'ag-dia-num' }, String(parseInt(d.slice(8, 10), 10))), h('span', { class: 'ag-dia-txt' }, D.fmtDiaSemanaCurto(d).replace(/^./, function (c) { return c.toUpperCase(); }) + ' · ' + D.fmtDiaMes(d) + (d === D.HOJE ? ' · hoje' : ''))),
          h('div', { class: 'lista-simples' }, porDia[d].map(function (i) {
            var nova = i.atividade_id ? !!q.notificacaoNaoLida('responsavel', respId, 'atividades', i.atividade_id) : false;
            return P.itemAgenda(i, { href: '#/familia/agenda/' + i.id, nova: nova, selos: [i.origem === 'reuniao' ? ui.selo('reuniao', i.reuniao.situacao, { sm: true }) : null] });
          })));
      })) : P.vazio({ icone: 'event_available', titulo: 'Nenhum compromisso ' + (local.modo === 'dia' ? 'neste dia' : (local.modo === 'mes' ? 'neste mês' : 'nesta semana')), texto: local.tipos.length ? 'Limpe os filtros para ver todos os tipos.' : 'Use as setas para ver outros períodos.' });

      var cal = null;
      if (local.modo === 'mes') {
        cal = ui.calendario({ estado: { modo: 'mes', data: local.data }, semSeletor: true, semHoje: true, rotulo: 'Calendário do mês',
          eventos: itens.map(function (i) { return { id: i.id, inicio: i.inicio, titulo: i.titulo, tipo: i.tipo }; }),
          aoMudar: function (e) { local.data = e.data; BFCO.router.atualizar(); },
          aoAbrirDia: function (dia) { local.modo = 'dia'; local.data = dia; BFCO.router.atualizar(); } });
        cal.el.querySelector('.cal-hd').hidden = true;  // a navegação fica no cabeçalho da tela
      }

      return h('section', { class: 'view view-fam-agenda' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, est ? est.nome + (turma ? ' · ' + turma.nome : '') : ''), titulo: 'Agenda', direita: seg.el }),
        nav,
        filtros.el,
        cal ? h('div', { class: 'card card-cal' }, cal.el) : null,
        lista,
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: {
      anterior: function (ev, el, ctx) { ctx.local.data = mover(ctx.local.modo, ctx.local.data, -1); BFCO.router.atualizar(); },
      proximo: function (ev, el, ctx) { ctx.local.data = mover(ctx.local.modo, ctx.local.data, 1); BFCO.router.atualizar(); },
      hoje: function (ev, el, ctx) { ctx.local.data = D.HOJE; BFCO.router.atualizar(); }
    }
  };
})(window.BFCO);
