/* js/views/estudante/avaliacoes.js — E8 "Avaliações" (#/estudante/avaliacoes; PLANO §3.7, §6 E9b; CTX §9): próximas
   avaliações da turma e as notas que a escola já publicou, por bimestre. O estudante vê só as próprias notas, e só das
   avaliações publicadas (`avaliacoes.publicada_familia`): o que o Professor publica em Avaliações e notas aparece aqui.
   Sem média da turma, sem posição e sem comparação com colegas (CLAUDE.md regra 6). Só leitura. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes;

  function rotuloPeriodo(p) { return p.nome.replace(/\s*bimestre/i, ' bim.'); }

  BFCO.views.estudante.avaliacoes = {
    titulo: function () { return 'Avaliações'; },
    descricao: 'Próximas avaliações da turma e as suas notas já publicadas pela escola, por bimestre. Só as suas notas aparecem.',
    tabelas: ['avaliacoes', 'notas'],
    render: function (ctx) {
      var local = ctx.local;
      var ud = q.usuarioDemoAtual(), estId = ud ? ud.ref_id : ctx.store.get('personaEstudante');
      var kids = P.eKids(estId), tb = q.turmaDoEstudante(estId), turma = tb ? q.turma(tb.id) : null;
      var av = q.avaliacoesDoEstudante(estId), periodos = av.periodos, atual = D.periodoAtual();
      if (!local.periodo || !periodos.some(function (p) { return p.id === local.periodo; })) { local.periodo = atual ? atual.id : (periodos[0] && periodos[0].id); }

      var proximas = av.proximas.slice(0, kids ? 3 : 6);
      var cardProximas = P.card('Próximas avaliações', proximas.length
        ? h('ul', { class: 'lista-simples', 'aria-label': 'Próximas avaliações da turma' }, proximas.map(function (a) {
          return h('li', { class: 'ag-item' }, h('span', { class: 'ag-quando mono' }, P.quando(a.data)), ui.cti('grading', 'c-pedag', { tam: 'sm' }),
            h('span', { class: 'ag-corpo' }, h('span', { class: 'ag-titulo' }, a.disciplina ? a.disciplina.nome : 'Avaliação'), kids ? null : h('span', { class: 'ag-desc' }, a.titulo)),
            a.data === D.HOJE ? h('span', { class: 'ag-selos' }, ui.pill('Hoje', { tom: 'info', icone: 'today', sm: true })) : null);
        }))
        : h('p', { class: 'small txt-3' }, 'Nenhuma avaliação marcada para os próximos dias nesta demonstração.'),
        { icone: 'event', familia: 'c-pedag', sub: turma ? turma.nome : null });

      var corpoNotas = h('div', { class: 'stack', 'aria-live': 'polite' });
      function desenhar() {
        var per = periodos.filter(function (p) { return p.id === local.periodo; })[0];
        var lista = av.publicadas.filter(function (a) { return a.periodo_id === local.periodo; });
        var no;
        if (!lista.length) {
          no = P.vazio({ icone: 'schedule', titulo: 'Aguardando publicação', texto: per && per.inicio > D.HOJE ? 'Este bimestre ainda não começou.' : 'A escola ainda não publicou notas deste bimestre.' });
        } else {
          no = h('ul', { class: 'nota-lista', 'aria-label': 'Suas notas · ' + (per ? per.nome : '') }, lista.map(function (a) {
            var tem = !!a.nota;
            return h('li', { class: 'nota-item' },
              h('div', { class: 'nota-item-txt' }, h('span', { class: 'nota-item-titulo' }, a.disciplina ? a.disciplina.nome : 'Avaliação'),
                h('span', { class: 'nota-item-meta' }, a.titulo + ' · ' + D.fmtCurta(a.data)),
                tem && a.nota.devolutiva ? h('span', { class: 'nota-item-dev' }, ui.icone('chat_bubble'), a.nota.devolutiva) : null),
              tem ? h('span', { class: 'bol-nota', 'aria-label': 'Nota ' + T.numero(a.nota.valor) + ' de 10' }, T.numero(a.nota.valor)) : ui.pill('Aguardando nota', { sm: true, icone: 'schedule' }));
          }));
        }
        BFCO.dom.limpar(corpoNotas).appendChild(no);
      }
      desenhar();
      var seg = ui.seg({ rotulo: 'Bimestre', valor: local.periodo, classe: 'seg-cheio', opcoes: periodos.map(function (p) { return { valor: p.id, rotulo: rotuloPeriodo(p), rotuloAcessivel: p.nome + (atual && p.id === atual.id ? ', em andamento' : '') }; }), aoTrocar: function (v) { local.periodo = v; desenhar(); } });
      var cardNotas = P.card('Minhas notas', h('div', { class: 'stack' }, periodos.length ? seg.el : null, corpoNotas,
        h('p', { class: 'small txt-3' }, 'Notas de 0 a 10, publicadas pela escola. Só as suas notas aparecem aqui.')),
        { icone: 'grading', familia: 'c-pedag', sub: 'Avaliações do currículo oficial' });

      return h('section', { class: 'view view-est-avaliacoes' + (kids ? ' is-kids' : '') },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, turma ? turma.nome : ''), titulo: 'Avaliações', sub: kids ? 'Suas próximas avaliações e suas notas.' : 'Próximas avaliações da turma e as notas que a escola já publicou.' }),
        h('div', { class: 'grade-2 bol-grade' }, cardProximas, cardNotas),
        h('div', { class: 'callout info' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'Notas da escola'), h('p', null, 'A BF&CO. Academy é formação complementar e não entra nestas notas.'))),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
})(window.BFCO);
