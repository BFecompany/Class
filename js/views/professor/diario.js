/* js/views/professor/diario.js — P3 "Diário de classe" (#/professor/diario?turma=; PLANO §3.5, §1.17 .chamada; CTX §7):
   aulas do dia (conteúdo ministrado e observação), grade de chamada com controle segmentado Presente/Ausente/Justificada,
   "Marcar todos presentes" e o único primário da vista, "Salvar diário". A chamada de hoje nasce sem registro (todos
   sugeridos como presentes) e só grava ao salvar: insert em `frequencias` + update em `aulas` (diario_situacao = salvo),
   num único db.lote. Depois de salvo, a tela mostra o selo "Diário salvo" e fica só leitura. Dias passados: consulta.
   Marcas não salvas ficam em ctx.local (por turma e dia); "Reiniciar demonstração" apaga tudo. Teclado: Tab entre
   estudantes, setas dentro do segmentado. Texto digitado entra só por textContent/value (K10). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes;
  var OPCOES = [{ valor: 'presente', rotulo: 'Presente', icone: 'check_circle' }, { valor: 'ausente', rotulo: 'Ausente', icone: 'cancel' }, { valor: 'justificada', rotulo: 'Justificada', icone: 'description' }];

  function chave(turmaId, data) { return turmaId + '|' + data; }
  function estadoLocal(local, turmaId, data) {
    var k = chave(turmaId, data);
    local.edicoes = local.edicoes || {};
    local.edicoes[k] = local.edicoes[k] || { marcas: {}, conteudo: {}, observacao: '' };
    return local.edicoes[k];
  }
  function resumo(chamada, marcas) {
    var c = { presente: 0, ausente: 0, justificada: 0 };
    chamada.forEach(function (l) { c[marcas[l.estudante.id] || l.situacao]++; });
    return c.presente + ' ' + T.plural(c.presente, 'presente', 'presentes') + ' · ' + c.ausente + ' ' + T.plural(c.ausente, 'ausente', 'ausentes') + ' · ' + c.justificada + ' ' + T.plural(c.justificada, 'justificada', 'justificadas');
  }
  function diaAnterior(data) { var d = D.somarDias(data, -1); while (!D.diaLetivo(d) && d > '2026-07-27') { d = D.somarDias(d, -1); } return d; }
  function diaSeguinte(data) { var d = D.somarDias(data, 1); while (!D.diaLetivo(d) && d < D.HOJE) { d = D.somarDias(d, 1); } return d; }

  BFCO.views.professor.diario = {
    titulo: function () { return 'Diário de classe'; },
    tabelas: ['aulas', 'frequencias'],
    render: function (ctx) {
      var local = ctx.local;
      var turmaId = ctx.store.get('turmaId');
      if (!local.data || local.data > D.HOJE) { local.data = D.HOJE; }
      var data = local.data;
      var ud = q.usuarioDemoAtual(), profId = ud ? ud.ref_id : 'prof-01';
      var turmas = q.turmasDoProfessor(profId);
      var diario = q.diarioDoDia(turmaId, data);
      var turma = diario.turma;
      var horarios = {};
      q.horariosDoDia(turmaId, data).forEach(function (hr) { horarios[hr.ordem] = hr; });
      var edicao = estadoLocal(local, turmaId, data);
      var editavel = diario.pendente;   // só o dia ainda não salvo recebe marcações
      var hoje = data === D.HOJE;

      /* ----- cabeçalho: seletor de turma e navegação de dia ----- */
      var segTurma = ui.seg({ rotulo: 'Turma do diário', valor: turmaId, opcoes: turmas.map(function (t) { return { valor: t.id, rotulo: t.nome, icone: 'class' }; }), aoTrocar: function (v) { ctx.store.set('turmaId', v); } });
      var navDia = h('div', { class: 'diario-dia', role: 'group', 'aria-label': 'Dia do diário' },
        h('button', { type: 'button', class: 'btn-icon', 'aria-label': 'Dia letivo anterior', 'data-acao': 'diaAnterior' }, ui.icone('chevron_left')),
        h('span', { class: 'diario-dia-txt' }, (hoje ? 'Hoje, ' : '') + D.fmtExtensa(data)),
        h('button', { type: 'button', class: 'btn-icon', 'aria-label': 'Próximo dia letivo', 'data-acao': 'diaSeguinte', disabled: hoje }, ui.icone('chevron_right')),
        hoje ? null : h('button', { type: 'button', class: 'btn-secondary btn-sm', 'data-acao': 'irHoje' }, 'Hoje'));

      if (!diario.aulas.length) {
        return h('section', { class: 'view view-diario' },
          P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, turma ? turma.escola.nome_curto : ''), titulo: 'Diário de classe', direita: [segTurma.el, navDia] }),
          P.vazio({ icone: 'event_busy', titulo: 'Sem aulas registradas neste dia', texto: data > D.HOJE ? 'A demonstração registra aulas até hoje, ' + D.fmtCurta(D.HOJE) + '.' : 'Não há aulas desta turma em ' + D.fmtCurta(data) + '. Use as setas para trocar o dia.' }));
      }

      /* ----- aulas do dia ----- */
      var camposConteudo = {};
      var aulasLista = h('ol', { class: 'aulas-dia' }, diario.aulas.map(function (a) {
        var hr = horarios[a.ordem];
        var valor = edicao.conteudo[a.id] !== undefined ? edicao.conteudo[a.id] : (a.conteudo || '');
        var campo = null;
        if (editavel) {
          campo = ui.campo({ id: 'conteudo-' + a.id, rotulo: 'Conteúdo ministrado', valor: valor, placeholder: 'Ex.: ' + (a.disciplina ? a.disciplina.nome : 'conteúdo') + ' — tema da aula', aoMudar: function (v) { edicao.conteudo[a.id] = v; } });
          camposConteudo[a.id] = campo;
        }
        return h('li', { class: 'aula-dia' },
          h('div', { class: 'aula-dia-hd' },
            h('span', { class: 'aula-dia-hora mono' }, hr ? hr.inicio + '–' + hr.fim : a.ordem + 'ª aula'),
            ui.cti('menu_book', 'c-pedag', { tam: 'sm' }),
            h('span', { class: 'aula-dia-disc' }, a.disciplina ? a.disciplina.nome : ''),
            h('span', { class: 'aula-dia-prof small txt-3' }, a.profissional ? a.profissional.nome : ''),
            ui.selo('diario', a.diario_situacao, { sm: true })),
          campo ? campo.el : h('p', { class: 'aula-dia-conteudo' }, valor || h('span', { class: 'txt-3' }, 'Sem conteúdo registrado')));
      }));
      var obsValor = edicao.observacao || (diario.aulas[0] && diario.aulas[0].observacao) || '';
      var campoObs = editavel ? ui.campo({ id: 'observacao-dia', tipo: 'textarea', rotulo: 'Observação pedagógica do dia', valor: obsValor, placeholder: 'Registro reservado à equipe pedagógica. Opcional.', dica: T.avisos.registroRestrito, aoMudar: function (v) { edicao.observacao = v; } }) : null;
      var cardAulas = P.card('Aulas do dia', h('div', { class: 'stack' }, aulasLista, campoObs ? campoObs.el : (obsValor ? h('div', null, h('span', { class: 'legenda' }, 'Observação pedagógica'), h('p', { class: 'aula-dia-conteudo' }, obsValor)) : null)),
        { icone: 'menu_book', familia: 'c-pedag', sub: diario.aulas.length + ' aulas · ' + (turma ? turma.nome + ' · ' + T.rotulo('turno', turma.turno) : '') });

      /* ----- chamada ----- */
      var segs = {}, selos = {};
      var resumoEl = h('span', { class: 'chamada-resumo' }, resumo(diario.chamada, edicao.marcas));
      function atualizarLinha(estId, v) {
        edicao.marcas[estId] = v;
        var novo = ui.selo('frequencia', v, { sm: true });
        selos[estId].parentNode.replaceChild(novo, selos[estId]);
        selos[estId] = novo;
        resumoEl.textContent = resumo(diario.chamada, edicao.marcas);
      }
      var linhas = diario.chamada.map(function (l) {
        var est = l.estudante, atual = edicao.marcas[est.id] || l.situacao;
        var selo = ui.selo('frequencia', atual, { sm: true });
        selos[est.id] = selo;
        var controle = null;
        if (editavel) {
          var s = ui.seg({ sm: true, rotulo: 'Situação de ' + est.nome, valor: atual, opcoes: OPCOES, aoTrocar: function (v) { atualizarLinha(est.id, v); } });
          segs[est.id] = s;
          controle = s.el;
        }
        return h('div', { class: 'chamada-linha', role: 'listitem' },
          h('div', { class: 'chamada-est' }, ui.avatar(ui.iniciais(est.nome), { tam: 'sm' }), h('div', { class: 'chamada-nome-wrap' }, h('span', { class: 'chamada-nome' }, est.nome), h('span', { class: 'chamada-cod' }, est.codigo_matricula))),
          h('div', { class: 'chamada-ctrl' }, controle),
          h('div', { class: 'chamada-sit' }, selo, !editavel && l.sugerido ? h('span', { class: 'small txt-3' }, ' sugerido') : null));
      });
      var grade = h('div', { class: 'chamada', role: 'list', 'aria-label': 'Chamada de ' + (turma ? turma.nome : '') },
        h('div', { class: 'chamada-hd', 'aria-hidden': 'true' }, h('span', null, 'Estudante'), h('span', null, editavel ? 'Marcar' : ''), h('span', null, 'Situação')),
        linhas);
      var acoesHd = editavel ? h('button', { type: 'button', class: 'btn-secondary btn-sm', onclick: function () { diario.chamada.forEach(function (l) { if (segs[l.estudante.id]) { segs[l.estudante.id].definir('presente', false, true); } atualizarLinha(l.estudante.id, 'presente'); }); } }, ui.icone('done_all'), 'Marcar todos presentes') : null;
      var rodape = editavel
        ? [resumoEl, h('button', { type: 'button', class: 'btn-primary', 'data-acao': 'salvarDiario', style: { marginLeft: 'auto' } }, ui.icone('save'), 'Salvar diário')]
        : [resumoEl, h('span', { style: { marginLeft: 'auto' } }, ui.selo('diario', 'salvo'))];
      var cardChamada = P.card('Chamada', h('div', { class: 'stack' },
        diario.salvo ? h('div', { class: 'callout ok' }, ui.icone('check_circle'), h('div', null, h('span', { class: 'callout-k' }, T.toasts.diarioSalvo), h('p', null, 'As frequências deste dia já contam na frequência do bimestre vista pela família. Nada saiu da demonstração.'))) : null,
        grade), { icone: 'fact_check', familia: 'c-pedag', sub: diario.chamada.length + ' estudantes' + (editavel ? ' · sugeridos como presentes até você salvar' : ''), acoes: acoesHd, rodape: rodape });

      return h('section', { class: 'view view-diario' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, turma ? turma.escola.nome_curto : ''), titulo: 'Diário de classe', direita: [segTurma.el, navDia] }),
        h('div', { class: 'diario-grid' }, cardAulas, cardChamada),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios + ' · ' + T.avisos.nenhumEnvio));
    },
    acoes: {
      diaAnterior: function (ev, el, ctx) { ctx.local.data = diaAnterior(ctx.local.data || D.HOJE); BFCO.router.atualizar(); },
      diaSeguinte: function (ev, el, ctx) { ctx.local.data = diaSeguinte(ctx.local.data || D.HOJE); BFCO.router.atualizar(); },
      irHoje: function (ev, el, ctx) { ctx.local.data = D.HOJE; BFCO.router.atualizar(); },
      salvarDiario: function (ev, el, ctx) {
        var turmaId = ctx.store.get('turmaId'), data = ctx.local.data || D.HOJE;
        var diario = q.diarioDoDia(turmaId, data);
        if (!diario.pendente) { return; }
        var edicao = estadoLocal(ctx.local, turmaId, data);
        var ud = q.usuarioDemoAtual(), profId = ud ? ud.ref_id : 'prof-01';
        BFCO.db.lote(function () {
          diario.aulas.forEach(function (a) {
            diario.chamada.forEach(function (l) {
              BFCO.db.insert('frequencias', { aula_id: a.id, estudante_id: l.estudante.id, situacao: edicao.marcas[l.estudante.id] || l.situacao, justificativa_id: null });
            });
            BFCO.db.update('aulas', a.id, { diario_situacao: 'salvo', conteudo: (edicao.conteudo[a.id] !== undefined ? edicao.conteudo[a.id] : a.conteudo) || '', observacao: edicao.observacao || '' });
          });
          var n = BFCO.db.um('notificacoes', { destinatario_tipo: 'profissional', destinatario_id: profId, tipo: 'frequencia', ref_id: turmaId, lida: false });
          if (n) { BFCO.db.update('notificacoes', n.id, { lida: true }); }
        });
        delete ctx.local.edicoes[chave(turmaId, data)];
        ui.toast(T.toasts.diarioSalvo, { icone: 'check_circle' });
      }
    }
  };
})(window.BFCO);
