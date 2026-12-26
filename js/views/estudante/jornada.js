/* js/views/estudante/jornada.js — E1 "Minha jornada" (#/estudante; PLANO §3.7; CTX §9): próxima atividade em destaque,
   atividades próximas, avisos da escola, materiais novos e a trilha da BF&CO. Academy (formação complementar, área
   separada: nunca altera notas nem frequência). Kids (linha até 10 anos) tem menos itens e alvos maiores (.is-kids).
   Só leitura; a atividade publicada pelo professor aparece aqui no instante seguinte (mesma tabela `atividades`). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes;

  function eKids(linha) { return !!linha && /kids/i.test(String(linha.id) + ' ' + String(linha.nome || '')); }
  function itemAtividade(a, estId, kids) {
    var nova = !!q.notificacaoNaoLida('estudante', estId, 'atividades', a.id);
    var prazo = a.prazo ? (a.prazo === D.HOJE ? 'Entrega hoje' : (a.prazo < D.HOJE ? 'Prazo em ' + D.fmtCurta(a.prazo) : 'Até ' + D.fmtDiaSemanaCurto(a.prazo) + ' ' + D.fmtCurta(a.prazo))) : 'Sem prazo';
    return h('a', { class: 'atv-card' + (kids ? ' lg' : ''), href: '#/estudante/atividades/' + a.id },
      ui.cti('assignment', 'c-pedag', { tam: kids ? '' : 'sm' }),
      h('span', { class: 'atv-corpo' },
        h('span', { class: 'atv-titulo' }, a.titulo),
        h('span', { class: 'atv-meta' }, (a.disciplina ? a.disciplina.nome : '') + ' · ' + prazo)),
      h('span', { class: 'atv-selos' }, nova ? ui.pill('Nova', { tom: 'info', icone: 'fiber_new', sm: true }) : null, ui.selo('entrega', a.situacaoEntrega, { sm: true })));
  }

  BFCO.views.estudante.jornada = {
    titulo: function () { return 'Minha jornada'; },
    descricao: 'Próxima atividade em destaque, atividades da turma, avisos da escola, materiais e a trilha da Academy. A atividade publicada pelo professor aparece aqui na hora.',
    tabelas: ['atividades', 'entregas', 'comunicados', 'materiais', 'academy_progresso', 'academy_matriculas', 'notificacoes'],
    render: function (ctx) {
      var ud = q.usuarioDemoAtual(), estId = ud ? ud.ref_id : ctx.store.get('personaEstudante');
      var est = q.estudante(estId), tb = q.turmaDoEstudante(estId), turma = tb ? q.turma(tb.id) : null;
      var linha = q.linhaAcademyDoEstudante(estId), kids = eKids(linha);
      var atividades = q.atividadesEstudante(estId);
      var pendentes = atividades.filter(function (a) { return a.situacaoEntrega === 'pendente' || a.situacaoEntrega === 'atrasada'; });
      var proxima = pendentes.filter(function (a) { return a.prazo && a.prazo >= D.HOJE; })[0] || pendentes[0] || null;
      var proximas = atividades.filter(function (a) { return a !== proxima && a.prazo && a.prazo >= D.somarDias(D.HOJE, -1); }).slice(0, kids ? 3 : 5);
      var avisos = turma ? q.comunicadosPara({ escolaId: turma.escola_id, turmaId: turma.id, publico: ['estudantes', 'todos'] }).slice(0, kids ? 2 : 3) : [];
      var materiais = turma ? q.materiaisDaTurma(turma.id).slice(0, kids ? 2 : 3) : [];
      var academy = q.matriculasAcademy(estId).filter(Boolean).slice(0, 2);
      var primeiroNome = est ? est.nome.split(' ')[0] : '';
      // Modo calmo (E11a; PLANO §1.18): só o principal na tela. Nada some do produto: o restante continua em Mensagens e Mais.
      var calmo = BFCO.a11y.pref('modo_calmo');
      var rot = calmo ? q.rotinaDoDia(estId, D.HOJE) : null, ad = rot ? q.agoraDepois(rot, D.soHora(D.AGORA)) : null;
      function passoRotina(k, it) {
        return h('div', { class: 'rotina-passo' + (k === 'Agora' ? ' is-agora' : '') }, h('span', { class: 'rotina-passo-k' }, k),
          h('span', { class: 'rotina-pic' }, ui.icone(it.icone)), h('span', { class: 'rotina-passo-rotulo' }, it.rotulo), h('span', { class: 'rotina-passo-hora mono' }, it.inicio));
      }
      var cardRotina = calmo && ad && (ad.agora || ad.depois) ? P.card('Minha rotina', h('div', { class: 'rotina-dupla' }, ad.agora ? passoRotina('Agora', ad.agora) : null, ad.depois ? passoRotina('Depois', ad.depois) : null),
        { icone: 'view_timeline', familia: 'c-aluno', sub: D.fmtExtensa(D.HOJE), rodape: h('a', { class: 'lnk', href: '#/estudante/rotina' }, 'Ver o dia inteiro', ui.icone('arrow_forward')) }) : null;
      if (calmo) { proximas = proximas.slice(0, 2); }
      // Densidade por persona (PLANO §3.7; CTX §9). Kids: três atalhos grandes e menos blocos. Future: resumo em números e a semana.
      var semana = !kids && turma ? q.agendaTurma(turma.id, D.HOJE, D.somarDias(D.HOJE, 14)).filter(function (i) { return i.publico !== 'equipe' && i.publico !== 'familias' && !(i.atividade && !i.atividade.visivel_estudante); }).slice(0, 4) : [];
      var entregues = atividades.filter(function (a) { return a.situacaoEntrega === 'entregue' || a.situacaoEntrega === 'em_revisao' || a.situacaoEntrega === 'devolvida'; }).length;
      var atalhosKids = kids ? h('nav', { class: 'atalhos atalhos-kids', 'aria-label': 'Atalhos' }, [['#/estudante/atividades', 'assignment', 'c-pedag', 'Tarefas'], ['#/estudante/agenda', 'event', 'c-com', 'Agenda'], ['#/estudante/mensagens?aba=professores', 'forum', 'c-com', 'Falar com o professor']].map(function (a) {
        return h('a', { class: 'atalho', href: a[0] }, ui.cti(a[1], a[2]), h('span', { class: 'atalho-txt' }, h('span', { class: 'atalho-rotulo' }, a[3])));
      })) : null;
      var resumo = kids ? null : h('div', { class: 'ind-band jornada-resumo' },
        h('div', { class: 'ind-stat' }, h('div', { class: 'ind-k' }, ui.indIc('pending', 'c-pedag'), 'Pendentes'), h('div', { class: 'ind-v' }, String(pendentes.length)), h('div', { class: 'ind-d' }, 'atividades para entregar')),
        h('div', { class: 'ind-stat' }, h('div', { class: 'ind-k' }, ui.indIc('task_alt', 'c-pedag'), 'Entregues'), h('div', { class: 'ind-v' }, String(entregues)), h('div', { class: 'ind-d' }, 'de ' + atividades.length + ' publicadas')),
        h('div', { class: 'ind-stat' }, h('div', { class: 'ind-k' }, ui.indIc('event', 'c-com'), 'Próximos 14 dias'), h('div', { class: 'ind-v' }, String(semana.length)), h('div', { class: 'ind-d' }, T.plural(semana.length, 'compromisso', 'compromissos'))));
      var cardSemana = kids ? null : P.card('Próximos compromissos', semana.length ? h('div', { class: 'lista-simples' }, semana.map(function (i) { return P.itemAgenda(i, { href: i.atividade_id && i.atividade && i.atividade.situacao === 'publicada' ? '#/estudante/atividades/' + i.atividade_id : null }); })) : P.vazio({ icone: 'event_available', titulo: 'Nada marcado nos próximos 14 dias' }),
        { icone: 'event', familia: 'c-com', sub: D.fmtCurta(D.HOJE) + ' a ' + D.fmtCurta(D.somarDias(D.HOJE, 14)), rodape: h('a', { class: 'lnk', href: '#/estudante/agenda' }, 'Ver agenda', ui.icone('arrow_forward')) });

      var destaque = proxima
        ? h('a', { class: 'destaque', href: '#/estudante/atividades/' + proxima.id },
          h('span', { class: 'destaque-eyebrow' }, 'Próxima atividade'),
          h('span', { class: 'destaque-titulo' }, proxima.titulo),
          h('span', { class: 'destaque-meta' }, (proxima.disciplina ? proxima.disciplina.nome : '') + ' · ' + (proxima.prazo === D.HOJE ? 'entrega hoje' : 'até ' + D.fmtExtensa(proxima.prazo).toLowerCase())),
          h('span', { class: 'destaque-acao' }, 'Abrir atividade', ui.icone('arrow_forward')))
        : h('div', { class: 'destaque is-livre' }, h('span', { class: 'destaque-eyebrow' }, 'Tudo entregue'), h('span', { class: 'destaque-titulo' }, 'Nenhuma atividade pendente'), h('span', { class: 'destaque-meta' }, 'Quando a escola publicar algo novo, aparece aqui.'));

      return h('section', { class: 'view view-jornada' + (kids ? ' is-kids' : '') },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, turma ? turma.nome + ' · ' + turma.escola.nome_curto : ''), titulo: 'Olá, ' + primeiroNome + '!', sub: kids ? 'Veja o que a escola preparou para você.' : 'Suas atividades, avisos e materiais da turma, num só lugar.' }),
        cardRotina,
        destaque,
        atalhosKids,
        calmo ? null : resumo,
        calmo ? null : cardSemana,
        P.card('Atividades', proximas.length ? h('div', { class: 'atv-lista' }, proximas.map(function (a) { return itemAtividade(a, estId, kids); })) : P.vazio({ icone: 'assignment', titulo: 'Sem outras atividades por agora' }),
          { icone: 'assignment', familia: 'c-pedag', sub: pendentes.length + ' ' + T.plural(pendentes.length, 'pendente', 'pendentes') + ' de ' + atividades.length, rodape: h('a', { class: 'lnk', href: '#/estudante/atividades' }, 'Ver todas as atividades', ui.icone('arrow_forward')) }),
        calmo ? h('div', { class: 'callout' }, ui.icone('self_improvement'), h('div', null, h('span', { class: 'callout-k' }, 'Modo calmo ligado'), h('p', null, 'Esta tela mostra só o principal. Avisos, materiais e a Academy continuam em Mensagens e em Mais.'))) : null,
        calmo ? null : P.card('Avisos da escola', avisos.length ? h('ul', { class: 'lista-simples' }, avisos.map(function (c) {
          return h('li', { class: 'ag-item' }, h('span', { class: 'ag-quando mono' }, P.quando(c.publicado_em)), ui.cti('campaign', 'c-com', { tam: 'sm' }), h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-titulo' }, c.titulo), h('span', { class: 'ag-desc' }, BFCO.a11y.texto(c.corpo, c.texto_simples))));
        })) : P.vazio({ icone: 'campaign', titulo: 'Sem avisos novos' }), { icone: 'campaign', familia: 'c-com' }),
        calmo || (kids && !materiais.length) ? null : P.card('Materiais da turma', materiais.length ? h('ul', { class: 'lista-simples' }, materiais.map(function (m) {
          return h('li', { class: 'ag-item' }, h('span', { class: 'ag-quando mono' }, D.fmtCurta(m.publicado_em)), ui.cti(P.iconeMaterial(m.tipo), 'c-pedag', { tam: 'sm' }), h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-titulo' }, m.titulo), h('span', { class: 'ag-desc' }, (m.disciplina ? m.disciplina.nome : '') + ' · ' + T.rotulo('tipoMaterial', m.tipo) + ' · ' + T.avisos.anexoFicticio)));
        })) : P.vazio({ icone: 'folder_open', titulo: 'Sem materiais' }), { icone: 'folder_open', familia: 'c-pedag' }),
        calmo ? null : P.card('Minha trilha na Academy', h('div', { class: 'stack' },
          academy.length ? academy.map(function (p) {
            return h('div', { class: 'trilha-item' },
              h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('span', { class: 'trilha-nome' }, p.curso ? (p.curso.titulo || p.curso.nome) : 'Curso'), ui.selo('academyMatricula', p.situacao, { sm: true })),
              ui.trilho({ total: p.total, feitas: p.concluidas, unidade: 'etapas', rotulo: 'Etapas concluídas' }),
              p.proxima ? h('span', { class: 'small txt-3' }, 'Próxima etapa: ' + p.proxima.titulo) : null);
          }) : P.vazio({ icone: 'auto_stories', titulo: 'Nenhuma trilha iniciada', texto: 'Explore o catálogo ilustrativo da Academy.' }),
          h('div', { class: 'callout info' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, T.avisos.formacao), h('p', null, T.avisos.academySeparada)))),
          { icone: 'auto_stories', familia: 'c-pedag', acoes: ui.pill(T.avisos.formacao, { tom: 'nv', icone: 'auto_stories', sm: true }), rodape: h('a', { class: 'btn-secondary btn-sm', href: '#/academy' }, ui.icone('auto_stories'), 'Abrir a Academy') }),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
})(window.BFCO);
