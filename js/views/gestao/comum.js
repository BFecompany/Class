/* js/views/gestao/comum.js — pedaços compartilhados pelas telas da Gestão escolar (E4; PLANO §3.4, §6 E4):
   escola em uso (store.escolaId), regra "unidade com dado nominal" (só a Horizonte na demonstração), o .hint-card que as
   listas mostram nas outras unidades, o .callout de registro restrito, o cartão de indicador (.ind-stat) e o avatar+código
   do estudante em tabelas. Tudo por BFCO.h (textContent); nenhum texto vira HTML. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q, P = BFCO.views.comum.partes;
  BFCO.views.gestao = BFCO.views.gestao || {};

  function escolaAtual(ctx) {
    var id = ctx.store.get('escolaId') || 'hz';
    return q.escola(id) || q.escola('hz');
  }
  function temNominal(escolaId) { return q.escolaTemDadosNominais(escolaId); }
  // E10: há registro nominal para consultar (Horizonte inteira ou a amostra de uma turma da Mirante)
  function temRegistros(escolaId) { return !!q.registrosNominais(escolaId); }
  // Unidade com registro nominal de parte das turmas (na demonstração: a Mirante, 1 turma de 28)
  function temAmostra(escolaId) { return q.registrosNominais(escolaId) === 'amostra'; }
  // Aviso das telas que mostram a amostra: quantas turmas e estudantes estão cadastrados diante do agregado da unidade
  function calloutAmostra(escolaId, complemento) {
    var a = q.amostraNominal(escolaId), e = q.escola(escolaId);
    if (!a) { return null; }
    return h('div', { class: 'callout info callout-amostra' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'Amostra da demonstração'),
      h('p', null, plural(a.turmas.length, 'turma', 'turmas') + ' com ' + plural(a.estudantes, 'estudante', 'estudantes') + ' (' + a.turmas.map(function (t) { return t.nome; }).join(', ') + '); os totais da unidade são agregados: a ' + e.nome_curto + ' tem ' + T.numero(a.deEstudantes) + ' estudantes em ' + T.numero(a.deTurmas) + ' turmas.' + (complemento ? ' ' + complemento : ''))));
  }
  // Aviso padrão para unidades sem dado nominal (PLANO §6 E4), com atalho que troca a unidade em uso
  function hintNominal(opts) {
    opts = opts || {};
    var hz = q.escola('hz'), amostra = opts.escolaId ? q.amostraNominal(opts.escolaId) : null;
    return ui.vazio({
      icone: 'school', titulo: 'Lista nominal disponível só na E. M. Horizonte',
      texto: 'Na demonstração, a lista nominal está disponível para a ' + (hz ? hz.nome_curto : 'E. M. Horizonte') + '. Nas demais unidades, esta tela mostra apenas os indicadores agregados' + (opts.complemento ? ' ' + opts.complemento : '') + '.' + (amostra ? ' Desta unidade, a amostra nominal (' + amostra.turmas.map(function (t) { return t.nome; }).join(', ') + ') aparece em Alunos, Turmas, Pedagógico, Documentos e Supervisão de conversas, e a Merenda mostra o cardápio da unidade.' : ''),
      acao: { rotulo: 'Usar a E. M. Horizonte', icone: 'swap_horiz', dataAcao: 'usarHorizonte' }
    });
  }
  function usarHorizonte(ev, el, ctx) {
    ctx.store.set('escolaId', 'hz');
    ui.toast(T.toasts.unidadeTrocada, { icone: 'school' });
  }
  function calloutRestrito(texto) {
    return h('div', { class: 'callout warn' }, ui.icone('lock'),
      h('div', null, h('span', { class: 'callout-k' }, T.avisos.registroRestrito), h('p', null, texto || 'O conteúdo desses registros não aparece na demonstração: no produto, só a equipe autorizada pela escola o consulta, com rastro de acesso.')));
  }
  function callout(tom, icone, titulo, texto) {
    return h('div', { class: 'callout' + (tom ? ' ' + tom : '') }, ui.icone(icone), h('div', null, titulo ? h('span', { class: 'callout-k' }, titulo) : null, texto ? h('p', null, texto) : null));
  }
  function stat(icone, familia, rotulo, valor, detalhe, opts) {
    opts = opts || {};
    var filhos = [
      h('div', { class: 'ind-k' }, ui.indIc(icone, familia), rotulo),
      h('div', { class: 'ind-v' }, String(valor), opts.de ? h('span', { class: 'of' }, ' ' + opts.de) : null),
      detalhe ? h('div', { class: 'ind-d' }, detalhe) : null
    ];
    var attrs = { class: 'ind-stat' + (opts.warn ? ' is-warn' : '') };
    return opts.href ? h('a', Object.assign(attrs, { href: opts.href }), filhos) : h('div', attrs, filhos);
  }
  function pessoaEstudante(e, opts) {
    opts = opts || {};
    return h('div', { class: 'td-pessoa' }, ui.avatar(ui.iniciais(e.nome), { tam: 'sm' }),
      h('div', { style: { minWidth: '0' } },
        opts.semLink ? h('span', { class: 'tbl-link' }, e.nome) : h('a', { class: 'tbl-link', href: '#/gestao/alunos/' + e.id }, e.nome),
        h('div', { class: 'td-sec mono' }, e.codigo_matricula || '')));
  }
  function voltar(href, rotulo) { return h('a', { class: 'lnk lnk-voltar', href: href }, ui.icone('arrow_back'), rotulo || 'Voltar'); }
  function eyebrow(ctx, extra) { var e = escolaAtual(ctx); return P.eyebrowPerfil(ctx.def, [e ? e.nome_curto : '', extra].filter(Boolean).join(' · ')); }
  function pct(v) { return v === null || v === undefined ? '—' : T.percentual(v); }
  function plural(n, um, varios) { return T.numero(n) + ' ' + T.plural(n, um, varios); }

  BFCO.views.gestao.comum = { escolaAtual: escolaAtual, temNominal: temNominal, temRegistros: temRegistros, temAmostra: temAmostra, calloutAmostra: calloutAmostra, hintNominal: hintNominal, usarHorizonte: usarHorizonte, calloutRestrito: calloutRestrito, callout: callout, stat: stat, pessoaEstudante: pessoaEstudante, voltar: voltar, eyebrow: eyebrow, pct: pct, plural: plural };
})(window.BFCO);
