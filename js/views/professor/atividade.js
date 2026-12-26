/* js/views/professor/atividade.js — detalhe da atividade (#/professor/atividades/:id; rota-janela 720; PLANO §3.5 P4):
   componente, tipo, prazo, publicação, instruções, anexo fictício, visibilidade, passos do ciclo, andamento das entregas e a
   lista de entregas em ordem alfabética (sem ranking) com devolutiva. Só leitura.
   E11b: quem publicou vê a versão adaptada que escreveu (para quem é, adaptações e passo a passo). A lista de entregas
   continua igual para todos: nenhuma linha marca quem recebeu outra versão. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes;

  BFCO.views.professor.atividade = {
    titulo: function (ctx) { var a = q.atividade(ctx.params.id); return a ? a.titulo : 'Atividade'; },
    tabelas: ['atividades', 'entregas', 'adaptacoes'],
    render: function (ctx) {
      var a = q.atividade(ctx.params.id);
      if (!a) { return P.vazio({ icone: 'search_off', titulo: 'Atividade não encontrada', texto: 'Ela pode ter sido removida ao reiniciar a demonstração.', acao: { rotulo: 'Voltar às atividades', href: '#/professor/atividades' } }); }
      var entregas = a.situacao === 'publicada' ? q.entregasDaAtividade(a.id) : [];
      var c = { total: entregas.length, pendente: 0, entregue: 0, em_revisao: 0, devolvida: 0, atrasada: 0 };
      entregas.forEach(function (e) { c[e.situacao] = (c[e.situacao] || 0) + 1; });
      var recebidas = c.entregue + c.em_revisao + c.devolvida;
      var passo = a.situacao === 'rascunho' ? 1 : (a.situacao === 'agendada' ? 1 : (c.devolvida > 0 ? 4 : (recebidas > 0 ? 3 : 2)));
      function step(n, rotulo) { return h('span', { class: 'step' + (n === passo ? ' cur' : '') }, h('span', { class: 'card-step' + (n < passo ? ' done' : (n > passo ? ' todo' : '')) }, n < passo ? h('span', { class: 'mat', 'aria-hidden': 'true', style: { fontSize: '13px' } }, 'check') : String(n)), rotulo); }

      var tabela = entregas.length ? ui.tabela({
        caption: 'Entregas de ' + a.titulo, porPagina: 30, unidade: 'entregas', linhas: entregas, estado: ctx.local.tabela = ctx.local.tabela || {},
        colunas: [
          { chave: 'estudante', rotulo: 'Estudante', valor: function (e) { return e.estudante.nome; }, render: function (e) { return h('div', { class: 'td-pessoa' }, ui.avatar(ui.iniciais(e.estudante.nome), { tam: 'sm' }), e.estudante.nome); } },
          { chave: 'situacao', rotulo: 'Situação', render: function (e) { return ui.selo('entrega', e.situacao, { sm: true }); } },
          { chave: 'atualizada_em', rotulo: 'Atualizada em', render: function (e) { return e.atualizada_em ? h('span', { class: 'mono small' }, D.fmtDataHora(e.atualizada_em)) : h('span', { class: 'td-sec' }, '—'); } },
          { chave: 'devolutiva', rotulo: 'Devolutiva', ordenavel: false, render: function (e) { return e.devolutiva ? e.devolutiva : h('span', { class: 'td-sec' }, '—'); } }
        ]
      }) : null;

      return h('div', { class: 'det' },
        h('div', { class: 'det-topo' }, ui.cti('assignment', 'c-pedag', { tam: 'big' }),
          h('div', { style: { minWidth: '0' } },
            h('div', { class: 'row', style: { gap: '6px' } }, ui.selo('atividade', a.situacao, { sm: true }), a.disciplina ? ui.pill(a.disciplina.nome, { familia: 'c-pedag', icone: 'menu_book', sm: true }) : null, ui.pill(T.rotulo('tipoAtividade', a.tipo), { sm: true, icone: 'label' }), a.turma ? ui.pill(a.turma.nome, { sm: true, icone: 'class' }) : null),
            h('p', { class: 'det-sub' }, a.prazo ? 'Prazo: ' + D.fmtExtensa(a.prazo) + (a.prazo >= D.HOJE ? ' (' + D.relativo(a.prazo) + ')' : '') : 'Sem prazo definido'))),
        h('div', { class: 'steps', 'aria-label': 'Ciclo da atividade' }, step(1, 'Rascunho'), step(2, 'Publicada'), step(3, 'Entregas'), step(4, 'Devolutiva')),
        P.dl([
          ['Publicada em', a.publicada_em ? D.fmtDataHora(a.publicada_em) : (a.situacao === 'agendada' ? 'Agendada' : 'Ainda não publicada')],
          ['Professor(a)', a.profissional ? a.profissional.nome : ''],
          ['Visível para', [a.visivel_familia ? 'Família' : null, a.visivel_estudante ? 'Estudante' : null].filter(Boolean).join(' e ') || 'Ninguém ainda'],
          ['Anexo', a.anexo_ficticio ? P.anexo(a.anexo_ficticio) : 'Sem anexo']
        ]),
        h('div', null, h('span', { class: 'legenda' }, 'Instruções'), h('p', { class: 'det-texto' }, a.descricao || 'Sem instruções registradas.')),
        q.adaptacoesDe('atividades', a.id).map(function (ad) { return BFCO.views.comum.inclusao.versaoAdaptada(ad, { para: 'professor', nome: ad.estudante ? ad.estudante.nome : null, titulo: a.titulo, chave: 'adapt-prof-' + ad.id }); }),
        a.situacao === 'publicada'
          ? h('div', { class: 'stack' },
            h('div', null, h('span', { class: 'legenda' }, 'Entregas recebidas'), h('div', { class: 'row', style: { marginTop: '6px' } }, ui.trilho({ total: c.total, feitas: recebidas, unidade: 'entregas recebidas', classe: 'trk-largo' }),
              ui.pill(c.pendente + ' pendentes', { tom: c.pendente ? 'warn' : '', icone: 'pending', sm: true }), ui.pill(c.em_revisao + ' em revisão', { tom: 'info', icone: 'sync', sm: true }), ui.pill(c.devolvida + ' devolvidas', { tom: 'ok', icone: 'check_circle', sm: true }), c.atrasada ? ui.pill(c.atrasada + ' atrasadas', { tom: 'warn', icone: 'warning', sm: true }) : null)),
            tabela ? tabela.el : null,
            h('p', { class: 'small txt-3' }, 'Lista em ordem alfabética. A demonstração não compara nem ordena estudantes por desempenho.'))
          : h('div', { class: 'callout' }, ui.icone('visibility_off'), h('div', null, h('span', { class: 'callout-k' }, a.situacao === 'rascunho' ? 'Rascunho' : 'Agendada'), h('p', null, 'Ainda não aparece para famílias e estudantes.' + (a.situacao === 'agendada' && a.publicada_em ? ' Publicação prevista para ' + D.fmtDataHora(a.publicada_em) + '.' : '')))));
    }
  };
})(window.BFCO);
