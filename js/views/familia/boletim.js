/* js/views/familia/boletim.js — F6 "Boletim e frequência" (#/familia/boletim; PLANO §3.6; CTX §8): notas publicadas pela
   escola e frequência do estudante selecionado, por bimestre. Só leitura e só dados publicados (avaliacoes.publicada_familia);
   o que a escola ainda não publicou aparece como "Aguardando publicação". Sem média da turma, sem comparação com colegas.
   A frequência muda quando o professor salva o diário de hoje (mesmas tabelas `aulas` e `frequencias`). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes, db = BFCO.db;

  function responsavelAtual() { var ud = q.usuarioDemoAtual(); return ud ? ud.ref_id : 'resp-001'; }
  function rotuloPeriodo(p) { return p.nome.replace(/\s*bimestre/i, ' bim.'); }

  BFCO.views.familia.boletim = {
    titulo: function () { return 'Boletim e frequência'; },
    descricao: 'Notas publicadas pela escola e frequência do estudante selecionado, por bimestre. Só aparece o que a escola já publicou; a frequência muda quando o professor salva o diário.',
    tabelas: ['notas', 'avaliacoes', 'aulas', 'frequencias', 'matriculas'],
    render: function (ctx) {
      var local = ctx.local, respId = responsavelAtual(), estId = ctx.store.get('estudanteFamiliaId'), est = q.estudante(estId);
      if (!est || !q.vinculoAutorizado(respId, estId)) {
        return h('section', { class: 'view' }, P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def), titulo: 'Boletim e frequência' }), P.vazio({ icone: 'family_restroom', titulo: 'Nenhum estudante vinculado', texto: 'Escolha um estudante no topo da tela.' }));
      }
      var tb = q.turmaDoEstudante(estId), turma = tb ? q.turma(tb.id) : null;
      var bol = q.boletim(estId), periodos = bol.periodos.length ? bol.periodos : db.select('periodos', null, { ordenar: 'ordem' });
      var atual = D.periodoAtual();
      if (!local.periodo || !periodos.some(function (p) { return p.id === local.periodo; })) { local.periodo = atual ? atual.id : (periodos[0] && periodos[0].id); }

      var corpo = h('div', { class: 'view-corpo' });
      function desenhar() {
        var per = periodos.filter(function (p) { return p.id === local.periodo; })[0];
        var freq = q.frequenciaEstudante(estId, local.periodo), ausencias = q.ausenciasEstudante(estId, local.periodo);
        var futuro = per && per.inicio > D.HOJE;
        var cardFreq = P.card('Frequência · ' + (per ? per.nome : ''), freq.semRegistros
          ? h('p', { class: 'small txt-3' }, futuro ? 'Este bimestre ainda não começou.' : 'Sem registros de frequência deste bimestre para ' + est.nome + ' nesta demonstração.')
          : h('div', { class: 'stack' },
            ui.proporcao({ pct: freq.pct || 0, lg: true, rotulo: 'Presença', texto: T.percentual(freq.pct) + ' · ' + freq.presencas + ' de ' + freq.total + ' aulas', warn: freq.pct !== null && freq.pct < 75 }),
            h('div', { class: 'row', style: { gap: '6px' } },
              ui.pill(freq.ausencias + ' ' + T.plural(freq.ausencias, 'aula com falta', 'aulas com falta'), { sm: true, icone: 'cancel', tom: freq.ausencias ? 'warn' : '' }),
              ui.pill(freq.justificadas + ' ' + T.plural(freq.justificadas, 'aula com ausência justificada', 'aulas com ausência justificada'), { sm: true, icone: 'description' })),
            ausencias.length ? h('ul', { class: 'lista-simples', 'aria-label': 'Dias com ausência' }, ausencias.map(function (a) {
              return h('li', { class: 'ag-item' }, h('span', { class: 'ag-quando mono' }, D.fmtDiaSemanaCurto(a.data) + ' ' + D.fmtCurta(a.data)),
                h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-titulo' }, a.aulas + ' ' + T.plural(a.aulas, 'aula', 'aulas')), a.justificativa ? h('span', { class: 'ag-desc' }, a.justificativa.motivo) : null),
                h('span', { class: 'ag-selos' }, ui.selo('frequencia', a.situacao, { sm: true })));
            })) : h('p', { class: 'small txt-3' }, 'Nenhuma ausência registrada neste bimestre.')),
          { icone: 'percent', familia: 'c-aluno', sub: 'Registrada pelo(a) professor(a) no diário de classe' });

        var linhas = bol.disciplinas.map(function (d) {
          var det = d.detalhe[local.periodo], nota = d.porPeriodo[local.periodo];
          return { disciplina: d.disciplina, nota: nota, avaliacoes: det ? det.notas : [] };
        });
        var comNota = linhas.filter(function (l) { return l.nota !== null && l.nota !== undefined; });
        var tabela;
        if (!bol.disciplinas.length) {
          tabela = P.vazio({ icone: 'grading', titulo: 'Boletim ainda não publicado', texto: (turma ? turma.escola.nome_curto : 'A escola') + ' não publicou notas de ' + est.nome + ' nesta demonstração.' });
        } else if (!comNota.length) {
          tabela = P.vazio({ icone: 'schedule', titulo: 'Aguardando publicação', texto: futuro ? 'Este bimestre ainda não começou.' : 'A escola ainda não publicou notas deste bimestre.' });
        } else {
          tabela = h('div', { class: 'tbl-wrap bol-wrap' }, h('table', { class: 'tbl bol-tbl' },
            h('caption', { class: 'sr-only' }, 'Boletim de ' + est.nome + ' · ' + (per ? per.nome : '')),
            h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Componente curricular'), h('th', { scope: 'col', class: 'th-num' }, 'Nota'))),
            h('tbody', null, linhas.map(function (l) {
              var tem = l.nota !== null && l.nota !== undefined;
              var dev = l.avaliacoes.map(function (n) { return n.devolutiva; }).filter(Boolean)[0];
              return h('tr', null,
                h('th', { scope: 'row', class: 'bol-disc' }, h('span', { class: 'bol-nome' }, l.disciplina.nome),
                  tem ? h('span', { class: 'td-sec bol-det' }, l.avaliacoes.length + ' ' + T.plural(l.avaliacoes.length, 'avaliação', 'avaliações') + (dev ? ' · ' + dev : '')) : null),
                h('td', { class: 'td-num' }, tem ? h('span', { class: 'bol-nota' }, T.numero(l.nota)) : ui.pill('Aguardando publicação', { sm: true, icone: 'schedule' })));
            }))));
        }
        var cardBol = P.card('Boletim · ' + (per ? per.nome : ''), h('div', { class: 'stack' }, tabela,
          h('p', { class: 'small txt-3' }, 'Notas de 0 a 10, publicadas pela escola. Não há comparação com outros estudantes.')),
          { icone: 'grading', familia: 'c-pedag', sub: turma ? turma.nome + ' · ' + turma.escola.nome_curto : null });
        BFCO.dom.limpar(corpo).appendChild(h('div', { class: 'grade-2 bol-grade' }, cardFreq, cardBol));
      }
      desenhar();
      var seg = ui.seg({ rotulo: 'Bimestre', valor: local.periodo, classe: 'seg-cheio', opcoes: periodos.map(function (p) { return { valor: p.id, rotulo: rotuloPeriodo(p), rotuloAcessivel: p.nome + (atual && p.id === atual.id ? ', em andamento' : '') }; }), aoTrocar: function (v) { local.periodo = v; desenhar(); } });

      return h('section', { class: 'view view-fam-boletim' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, est.nome + (turma ? ' · ' + turma.nome : '')), titulo: 'Boletim e frequência', sub: 'Somente o que a escola já publicou.' }),
        seg.el,
        corpo,
        h('div', { class: 'callout info' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'Currículo oficial da escola'), h('p', null, 'A BF&CO. Academy é formação complementar e não entra neste boletim nem na frequência.'))),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
})(window.BFCO);
