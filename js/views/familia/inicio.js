/* js/views/familia/inicio.js — F1 "Início" (#/familia; PLANO §3.6; CTX §8): o estudante selecionado (seletor no topo),
   próximos compromissos (a atividade publicada pelo professor chega aqui com o selo "Nova"), frequência do bimestre
   (muda se o diário de hoje marcar ausência), comunicados com confirmação de leitura, merenda de hoje e atalhos.
   Mobile-first; no desktop aparece no mockup de celular. Confirmar leitura grava em `leituras_comunicado` (K10: texto só
   por textContent; nada é enviado). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes, db = BFCO.db;

  function responsavelAtual() { var ud = q.usuarioDemoAtual(); return ud ? ud.ref_id : 'resp-001'; }
  function hrefAgenda(item) { return '#/familia/agenda/' + item.id; }

  BFCO.views.familia.inicio = {
    titulo: function () { return 'Início'; },
    descricao: 'Resumo do estudante selecionado: próximos compromissos (a atividade publicada pelo professor chega aqui como "Nova"), frequência do bimestre, comunicados e merenda de hoje.',
    tabelas: ['atividades', 'eventos', 'reunioes', 'aulas', 'frequencias', 'comunicados', 'leituras_comunicado', 'cardapios', 'notificacoes', 'vinculos'],
    render: function (ctx) {
      var respId = responsavelAtual(), estId = ctx.store.get('estudanteFamiliaId');
      var est = q.estudante(estId);
      if (!est || !q.vinculoAutorizado(respId, estId)) {
        return h('section', { class: 'view' }, P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def), titulo: 'Início' }), P.vazio({ icone: 'family_restroom', titulo: 'Nenhum estudante vinculado', texto: 'Escolha um estudante no topo da tela.' }));
      }
      var tb = q.turmaDoEstudante(estId), turma = tb ? q.turma(tb.id) : null;
      // atividades com notificação não lida ("Nova") vêm primeiro; o resto segue por data; no máximo 5 (correção pós-E3)
      var agenda = q.agendaFamilia(respId, estId, D.HOJE, D.somarDias(D.HOJE, 14)).map(function (i, idx) {
        return { item: i, idx: idx, nova: i.atividade_id ? !!q.notificacaoNaoLida('responsavel', respId, 'atividades', i.atividade_id) : false };
      }).sort(function (a, b) { return (a.nova === b.nova) ? a.idx - b.idx : (a.nova ? -1 : 1); }).slice(0, 5);
      var freq = q.frequenciaEstudante(estId);
      var hojeAusente = false;
      if (turma) {
        var aulasHoje = {};
        db.select('aulas', { turma_id: turma.id, data: D.HOJE }).forEach(function (a) { aulasHoje[a.id] = true; });
        hojeAusente = db.select('frequencias', { estudante_id: estId }).some(function (f) { return aulasHoje[f.aula_id] && f.situacao !== 'presente'; });
      }
      var comunicados = turma ? q.comunicadosPara({ escolaId: turma.escola_id, turmaId: turma.id, publico: ['familias', 'todos'] }).slice(0, 3) : [];
      var merenda = turma ? q.cardapioSemana(turma.escola_id).filter(function (d) { return d.hoje; })[0] : null;
      var vinculo = est ? db.um('vinculos', { responsavel_id: respId, estudante_id: estId }) : null;

      var cardEst = h('div', { class: 'est-card' },
        h('div', { class: 'est-card-topo' },
          ui.avatar(ui.iniciais(est.nome), { tam: 'lg' }),
          h('div', { class: 'est-card-txt' }, h('h1', { class: 'est-card-nome' }, est.nome), h('p', { class: 'est-card-sub' }, turma ? turma.nome + ' · ' + T.rotulo('turno', turma.turno) + ' · ' + turma.escola.nome_curto : 'Sem matrícula ativa'))),
        ui.seloDemo({ sm: true }));

      var compromissos = agenda.length ? h('div', { class: 'lista-simples' }, agenda.map(function (x) {
        return P.itemAgenda(x.item, { href: hrefAgenda(x.item), nova: x.nova });
      })) : P.vazio({ icone: 'event_available', titulo: 'Nada marcado nos próximos 14 dias' });

      var cardFreq = P.card('Frequência · ' + (freq.periodo ? freq.periodo.nome : ''), h('div', { class: 'stack' },
        freq.semRegistros ? h('p', { class: 'txt-3' }, 'Ainda não há registros neste bimestre.') : ui.proporcao({ pct: freq.pct || 0, lg: true, rotulo: 'Presença', texto: T.percentual(freq.pct) + ' · ' + freq.presencas + ' de ' + freq.total + ' aulas', warn: freq.pct !== null && freq.pct < 75 }),
        h('div', { class: 'row' }, ui.pill(freq.ausencias + ' ' + T.plural(freq.ausencias, 'falta', 'faltas'), { sm: true, icone: 'cancel', tom: freq.ausencias ? 'warn' : '' }), ui.pill(freq.justificadas + ' ' + T.plural(freq.justificadas, 'justificada', 'justificadas'), { sm: true, icone: 'description' }),
          hojeAusente ? ui.pill('Hoje: ausência registrada', { tom: 'warn', icone: 'warning', sm: true }) : ui.pill('Hoje: ' + (q.diarioDoDia(turma ? turma.id : null, D.HOJE).salvo ? 'presente' : 'diário ainda não salvo'), { sm: true, icone: q.diarioDoDia(turma ? turma.id : null, D.HOJE).salvo ? 'check_circle' : 'schedule' }))),
        { icone: 'percent', familia: 'c-aluno', rodape: h('a', { class: 'lnk', href: '#/familia/boletim' }, 'Boletim e frequência', ui.icone('arrow_forward')) });

      var listaCom = comunicados.length ? h('ul', { class: 'lista-simples' }, comunicados.map(function (c) {
        var lei = q.leituraDe(c.id, respId);
        var confirmar = c.requer_confirmacao && !(lei && lei.confirmado);
        return h('li', { class: 'ag-item com-item' },
          h('span', { class: 'ag-quando mono' }, P.quando(c.publicado_em)), ui.cti('campaign', 'c-com', { tam: 'sm' }),
          h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-titulo' }, c.titulo), h('span', { class: 'ag-desc' }, BFCO.a11y.texto(c.corpo, c.texto_simples))),
          h('span', { class: 'ag-selos' }, confirmar
            ? h('button', { type: 'button', class: 'btn-secondary btn-sm', 'data-acao': 'confirmarLeitura', 'data-id': c.id }, ui.icone('task_alt'), 'Confirmar leitura')
            : (c.requer_confirmacao ? ui.selo('leitura', 'lida', { sm: true }) : null)));
      })) : P.vazio({ icone: 'campaign', titulo: 'Sem comunicados recentes' });

      var cardMerenda = P.card('Merenda de hoje', merenda && merenda.refeicoes.length
        ? h('div', { class: 'stack' }, merenda.refeicoes.map(function (r) { return h('div', { class: 'merenda-ref' }, h('span', { class: 'legenda' }, T.rotulo('refeicao', r.refeicao)), h('p', null, r.itens)); }), h('div', { class: 'row' }, ui.selo('cardapio', merenda.situacao, { sm: true }), ui.pill(T.avisos.cardapio, { sm: true, icone: 'info' })))
        : h('p', { class: 'txt-3' }, merenda && !merenda.letivo ? 'Hoje não há aula.' : 'Cardápio de hoje ainda não publicado.'),
        { icone: 'restaurant', familia: 'c-oper', rodape: h('a', { class: 'lnk', href: '#/familia/merenda' }, 'Cardápio da semana', ui.icone('arrow_forward')) });

      var atalhos = [
        { href: '#/familia/boletim', icone: 'grading', familia: 'c-aluno', rotulo: 'Boletim' },
        { href: '#/familia/merenda', icone: 'restaurant', familia: 'c-oper', rotulo: 'Merenda' },
        { href: '#/familia/mensagens', icone: 'chat', familia: 'c-com', rotulo: 'Mensagens' },
        { href: '#/familia/documentos', icone: 'description', familia: 'c-equipe', rotulo: 'Documentos' }
      ];
      // E11b: só a família do estudante com plano de apoio ganha estes dois atalhos
      if (q.temPlanoDeApoio(estId) && db.um('peis', { estudante_id: estId })) {
        atalhos.unshift({ href: '#/familia/diario', icone: 'edit_note', familia: 'c-com', rotulo: 'Diário casa–escola' });
        atalhos.unshift({ href: '#/familia/plano-de-apoio', icone: 'diversity_3', familia: 'c-aluno', rotulo: 'Plano de apoio' });
      }
      if (vinculo && vinculo.pode_ver_academy) { atalhos.push({ href: '#/familia/academy', icone: 'auto_stories', familia: 'c-pedag', rotulo: 'Academy', sub: T.avisos.formacao }); }

      return h('section', { class: 'view view-fam-inicio' },
        cardEst,
        P.card('Próximos compromissos', compromissos, { icone: 'event', familia: 'c-com', sub: D.fmtCurta(D.HOJE) + ' a ' + D.fmtCurta(D.somarDias(D.HOJE, 14)), rodape: h('a', { class: 'lnk', href: '#/familia/agenda' }, 'Ver agenda completa', ui.icone('arrow_forward')) }),
        cardFreq,
        P.card('Comunicados', listaCom, { icone: 'campaign', familia: 'c-com' }),
        cardMerenda,
        h('nav', { class: 'atalhos', 'aria-label': 'Atalhos' }, atalhos.map(function (a) {
          return h('a', { class: 'atalho', href: a.href }, ui.cti(a.icone, a.familia), h('span', { class: 'atalho-txt' }, h('span', { class: 'atalho-rotulo' }, a.rotulo), a.sub ? h('span', { class: 'atalho-sub' }, a.sub) : null));
        })),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios + ' · ' + T.avisos.nenhumEnvio));
    },
    acoes: {
      confirmarLeitura: function (ev, el) {
        var id = el.getAttribute('data-id'), respId = responsavelAtual();
        if (!db.get('comunicados', id)) { return; }
        var lei = q.leituraDe(id, respId);
        if (lei) { db.update('leituras_comunicado', lei.id, { confirmado: true, lido_em: lei.lido_em || P.agora() }); }
        else { db.insert('leituras_comunicado', { comunicado_id: id, responsavel_id: respId, lido_em: P.agora(), confirmado: true }); }
        ui.toast('Leitura confirmada na demonstração', { icone: 'task_alt' });
      }
    }
  };
})(window.BFCO);
