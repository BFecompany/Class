/* js/views/gestao/inicio.js — G1 Dashboard da escola (#/gestao; PLANO §3.4, §6 E4; CTX §6): frase-resumo e indicadores da
   unidade em uso (mesmos números de BFCO.q.indicadoresEscola que a Secretaria vê), agenda de hoje, pendências com link,
   avisos operacionais e frequência mensal. Trocar a unidade (faixa de demonstração) troca tudo; nas unidades sem dado
   nominal os blocos que dependem de registros mostram o .hint-card. Nenhum .btn-primary: a tela é de leitura. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum;

  function itemPend(icone, familia, titulo, detalhe, href, tom) {
    return h('a', { class: 'ag-item ag-link', href: href },
      ui.cti(icone, familia, { tam: 'sm' }),
      h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-titulo' }, titulo), detalhe ? h('span', { class: 'ag-desc' }, detalhe) : null),
      tom ? h('span', { class: 'ag-selos' }, ui.pill(tom.rotulo, { tom: tom.tom, icone: tom.icone, sm: true })) : null);
  }

  BFCO.views.gestao.inicio = {
    titulo: function (ctx) { var e = G.escolaAtual(ctx); return e ? e.nome_curto : 'Dashboard da escola'; },
    tabelas: ['aulas', 'frequencias', 'eventos', 'chamados', 'cardapios', 'pendencias_escola', 'reunioes', 'solicitacoes_documentos', 'justificativas', 'conversas', 'rotas', 'matriculas'],
    render: function (ctx) {
      var escola = G.escolaAtual(ctx), ind = q.indicadoresEscola(escola.id), nominal = G.temNominal(escola.id);
      var pend = ind.pendencias || {};
      var diariosPend = nominal ? q.diariosPendentes(escola.id, D.HOJE) : [];
      var agendaHoje = q.agendaEscola(escola.id, D.HOJE, D.HOJE).filter(function (i) { return i.publico !== 'estudantes'; });
      var reunioesHoje = nominal ? q.reunioesDaEscola(escola.id).filter(function (r) { return D.soData(r.inicio) === D.HOJE && r.situacao !== 'cancelada'; }) : [];
      var mensais = q.indicadoresMensais(escola.id).filter(function (m) { return m.mes <= D.mesChave(D.HOJE); });
      var totalPend = (pend.diarios || 0) + (pend.documentos || 0) + (pend.justificativas || 0) + (pend.solicitacoes || 0);

      // Pendências (cada linha leva para a tela que resolve)
      var listaPend = [];
      if (nominal && diariosPend.length) { listaPend.push(itemPend('fact_check', 'c-pedag', G.plural(diariosPend.length, 'diário pendente hoje', 'diários pendentes hoje'), diariosPend.map(function (t) { return t.nome; }).join(' · '), '#/gestao/pedagogico', T.situacao('diario', 'pendente'))); }
      else if (!nominal && pend.diarios) { listaPend.push(itemPend('fact_check', 'c-pedag', G.plural(pend.diarios, 'diário pendente', 'diários pendentes'), 'Indicador agregado da unidade', '#/gestao/pedagogico', T.situacao('diario', 'pendente'))); }
      if (pend.documentos) { listaPend.push(itemPend('description', 'c-equipe', G.plural(pend.documentos, 'solicitação de documento aguardando', 'solicitações de documentos aguardando'), 'Declarações, histórico e transferências pedidos pelas famílias', '#/gestao/documentos?aba=documentos', T.situacao('solicitacao', 'em_analise'))); }
      if (pend.justificativas) { listaPend.push(itemPend('event_busy', 'c-aluno', G.plural(pend.justificativas, 'justificativa de ausência em análise', 'justificativas de ausência em análise'), 'Enviadas pelas famílias pelo aplicativo', '#/gestao/documentos?aba=justificativas', T.situacao('justificativa', 'em_analise'))); }
      if (pend.solicitacoes) { listaPend.push(itemPend('handshake', 'c-com', G.plural(pend.solicitacoes, 'atendimento sem resposta', 'atendimentos sem resposta'), 'Conversas e pedidos de reunião pelos canais institucionais', nominal ? '#/gestao/comunicacao?aba=atendimento' : '#/gestao/comunicacao', T.situacao('conversa', 'aberta'))); }

      // Avisos operacionais (só onde há registros)
      var avisos = [];
      if (nominal) {
        var chamados = BFCO.db.select('chamados', { escola_id: escola.id });
        var bloqueados = chamados.filter(function (c) { return c.situacao === 'bloqueado'; }), abertos = chamados.filter(function (c) { return c.situacao === 'aberto' || c.situacao === 'em_atendimento'; });
        if (bloqueados.length) { avisos.push(itemPend('build', 'c-oper', bloqueados[0].titulo, 'Chamado de manutenção bloqueado · prazo ' + D.fmtCurta(bloqueados[0].prazo), '#/gestao/manutencao', T.situacao('chamado', 'bloqueado'))); }
        if (abertos.length) { avisos.push(itemPend('build', 'c-oper', G.plural(abertos.length, 'chamado de manutenção em andamento', 'chamados de manutenção em andamento'), abertos.map(function (c) { return c.titulo; }).slice(0, 2).join(' · '), '#/gestao/manutencao')); }
        var emRevisao = BFCO.db.select('cardapios', function (c) { return c.escola_id === escola.id && c.situacao === 'revisao'; });
        var diasRev = {}; emRevisao.forEach(function (c) { diasRev[c.data] = true; });
        if (emRevisao.length) { avisos.push(itemPend('restaurant', 'c-oper', 'Cardápio aguardando publicação', Object.keys(diasRev).sort().map(function (d) { return D.fmtDiaSemanaCurto(d) + ' ' + D.fmtCurta(d); }).join(' · '), '#/gestao/merenda', T.situacao('cardapio', 'revisao'))); }
        BFCO.db.select('rotas', function (r) { return r.escola_id === escola.id && r.situacao !== 'normal'; }).forEach(function (r) { avisos.push(itemPend('directions_bus', 'c-oper', r.nome, 'Rota com alteração informada às famílias atendidas', '#/gestao/transporte', T.situacao('rota', r.situacao))); });
      }

      var agendaNos = agendaHoje.map(function (i) { return P.itemAgenda(i, { href: '#/gestao/agenda', selos: [i.escopo === 'rede' ? ui.pill('Rede', { sm: true, icone: 'account_balance' }) : null, i.turma_id && BFCO.db.get('turmas', i.turma_id) ? ui.pill(BFCO.db.get('turmas', i.turma_id).nome, { sm: true, icone: 'class' }) : null] }); })
        .concat(reunioesHoje.map(function (r) { return P.itemAgenda({ tipo: 'reuniao', titulo: 'Reunião com ' + (r.responsavel ? r.responsavel.nome : 'responsável'), descricao: (r.profissional ? r.profissional.nome : '') + (r.estudante ? ' · sobre ' + r.estudante.nome : ''), inicio: r.inicio }, { href: '#/gestao/comunicacao?aba=reunioes', selos: [ui.selo('reuniao', r.situacao, { sm: true })] }); }));

      var grafico = mensais.length ? ui.graficos.linha({
        dados: mensais.map(function (m) { return { rotulo: D.fmtMesCurto(m.mes), valor: m.frequencia }; }),
        formato: function (v) { return T.percentual(v); }, min: 80, max: 100, unidade: '%', titulo: 'Frequência mensal · ' + escola.nome_curto, nota: 'Mínimo de referência da rede: 75% (a validar). Período letivo de fevereiro a setembro.'
      }) : P.vazio({ icone: 'show_chart', titulo: 'Sem série mensal' });

      return h('section', { class: 'view view-gestao-inicio' },
        P.cabecalho({ eyebrow: G.eyebrow(ctx, D.fmtExtensa(D.HOJE)), titulo: escola.nome, sub: 'Visão do dia da unidade: indicadores, agenda, pendências e avisos operacionais. Os números são os mesmos que a Secretaria vê na rede.', direita: ui.pill(T.rotulo('zona', escola.zona) + ' · ' + T.listaTurnos(escola.turnos), { icone: 'school', sm: true }) }),
        h('p', { class: 'sum-sentence' }, h('strong', null, T.numero(ind.estudantes) + ' estudantes'), ' em ', h('strong', null, T.numero(ind.turmas) + ' turmas'), ' e ' + ind.turnos + ' ' + T.plural(ind.turnos, 'turno', 'turnos') + ', com frequência de ', h('strong', null, T.percentual(ind.frequencia_periodo)), ' no bimestre' + (totalPend ? ' e ' + T.numero(totalPend) + ' ' + T.plural(totalPend, 'pendência', 'pendências') + ' para hoje.' : '.')),
        h('div', { class: 'ind-band' },
          G.stat('person', 'c-aluno', 'Alunos', T.numero(ind.estudantes), 'Ocupação de ' + T.percentual(ind.ocupacaoPct) + ' de ' + T.numero(ind.capacidade) + ' vagas', { href: '#/gestao/alunos' }),
          G.stat('class', 'c-rede', 'Turmas', T.numero(ind.turmas), ind.turnos + ' ' + T.plural(ind.turnos, 'turno', 'turnos') + ' · ' + T.listaTurnos(escola.turnos), { href: '#/gestao/turmas' }),
          G.stat('percent', 'c-pedag', 'Frequência no bimestre', T.percentual(ind.frequencia_periodo), (D.periodoAtual() ? D.periodoAtual().nome : '') + ' · mínimo de 75% a validar', { href: '#/gestao/pedagogico' }),
          G.stat('badge', 'c-equipe', 'Professores', T.numero(ind.professores), 'Equipe docente lotada na unidade', { href: '#/gestao/equipe' }),
          G.stat('fact_check', 'c-pedag', 'Diários pendentes hoje', T.numero(pend.diarios || 0), nominal ? (diariosPend.length ? diariosPend.map(function (t) { return t.nome; }).join(' · ') : 'Todos os diários de hoje salvos') : 'Diários em dia: ' + T.percentual(ind.diarios_em_dia_pct), { href: '#/gestao/pedagogico', warn: !!(pend.diarios) }),
          G.stat('description', 'c-equipe', 'Documentos pendentes', T.numero(pend.documentos || 0), 'Solicitações das famílias aguardando', { href: '#/gestao/documentos?aba=documentos', warn: !!(pend.documentos) }),
          G.stat('event_busy', 'c-aluno', 'Justificativas a analisar', T.numero(pend.justificativas || 0), 'Ausências justificadas pelas famílias', { href: '#/gestao/documentos?aba=justificativas', warn: !!(pend.justificativas) }),
          G.stat('family_restroom', 'c-aluno', 'Contas de responsáveis', T.numero(ind.contas ? ind.contas.vinculadas : 0), T.numero(ind.contas ? ind.contas.acessaram_periodo : 0) + ' acessaram no período', { href: '#/gestao/comunicacao' })),
        h('div', { class: 'grade-2' },
          P.card('Agenda de hoje', agendaNos.length ? h('div', { class: 'lista-simples' }, agendaNos) : P.vazio({ icone: 'event_available', titulo: 'Sem compromissos hoje', texto: 'A agenda da escola está vazia para ' + D.fmtCurta(D.HOJE) + '.' }), { icone: 'event', familia: 'c-com', sub: D.fmtExtensa(D.HOJE), rodape: h('a', { class: 'lnk', href: '#/gestao/agenda' }, 'Abrir agenda da escola', ui.icone('arrow_forward')) }),
          P.card('Pendências', listaPend.length ? h('div', { class: 'lista-simples' }, listaPend) : P.vazio({ icone: 'task_alt', titulo: 'Nada pendente', texto: 'Diários salvos, documentos atendidos e atendimentos respondidos.' }), { icone: 'pending_actions', familia: 'c-equipe', sub: G.plural(listaPend.length, 'item', 'itens') })),
        h('div', { class: 'grade-2' },
          P.card('Avisos operacionais', nominal ? (avisos.length ? h('div', { class: 'lista-simples' }, avisos) : P.vazio({ icone: 'check_circle', titulo: 'Operação sem avisos' })) : G.hintNominal({ complemento: 'e não lista chamados, cardápio e rotas', escolaId: escola.id }), { icone: 'inventory_2', familia: 'c-oper', sub: 'Manutenção, merenda e transporte' }),
          P.card('Frequência mensal', grafico, { icone: 'show_chart', familia: 'c-pedag', sub: 'Média mensal de presença da unidade' })),
        P.card('Atalhos', h('div', { class: 'atalhos' },
          h('a', { class: 'atalho', href: '#/gestao/alunos' }, ui.cti('person', 'c-aluno', { tam: 'sm' }), h('span', { class: 'atalho-txt' }, h('span', { class: 'atalho-rotulo' }, 'Alunos'), h('span', { class: 'atalho-sub' }, 'Busca, filtros e cadastro simulado'))),
          h('a', { class: 'atalho', href: '#/gestao/turmas' }, ui.cti('class', 'c-rede', { tam: 'sm' }), h('span', { class: 'atalho-txt' }, h('span', { class: 'atalho-rotulo' }, 'Turmas'), h('span', { class: 'atalho-sub' }, 'Cards, tabela e grade'))),
          h('a', { class: 'atalho', href: '#/gestao/comunicacao' }, ui.cti('campaign', 'c-com', { tam: 'sm' }), h('span', { class: 'atalho-txt' }, h('span', { class: 'atalho-rotulo' }, 'Comunicação'), h('span', { class: 'atalho-sub' }, 'Comunicados, atendimento, reuniões'))),
          h('a', { class: 'atalho', href: '#/gestao/merenda' }, ui.cti('restaurant', 'c-oper', { tam: 'sm' }), h('span', { class: 'atalho-txt' }, h('span', { class: 'atalho-rotulo' }, 'Merenda'), h('span', { class: 'atalho-sub' }, 'Cardápio, execução e estoque'))),
          // E11b: atalho para a área restrita de inclusão. Nenhum nome e nenhum número de estudante aparece no dashboard.
          h('a', { class: 'atalho', href: '#/gestao/inclusao' }, ui.cti('diversity_3', 'c-aluno', { tam: 'sm' }), h('span', { class: 'atalho-txt' }, h('span', { class: 'atalho-rotulo' }, 'Inclusão'), h('span', { class: 'atalho-sub' }, 'Planos de apoio e AEE · acesso restrito')))), { classe: 'card-liso' }),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: { usarHorizonte: G.usarHorizonte }
  };
})(window.BFCO);
