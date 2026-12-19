/* js/views/comum/apresentacao.js — C1 provisória (#/apresentacao/:n). Os 13 passos (CTX §16) chegam na E8 em
   js/apresentacao/; aqui só a moldura: título do passo, navegação ← →, "Explorar plataforma" e o registro do passo no store. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, T = BFCO.textos;
  var PASSOS = ['Abertura', 'Propósito', 'Arquitetura de públicos', 'Secretaria de Educação', 'Gestão escolar', 'Professor', 'Família', 'Estudante', 'BF&CO. Academy', 'Indicadores e impacto pretendido', 'White label', 'Governança e implantação', 'Encerramento'];

  function numero(ctx) {
    var n = parseInt(ctx.params.n, 10);
    if (isNaN(n) || n < 1) { n = 1; }
    if (n > PASSOS.length) { n = PASSOS.length; }
    return n;
  }

  BFCO.views.comum.apresentacao = {
    titulo: function (ctx) { var n = numero(ctx); return 'Apresentação · ' + n + '. ' + PASSOS[n - 1]; },
    render: function (ctx) {
      var n = numero(ctx);
      if (BFCO.store.get('passoApresentacao') !== n) { BFCO.store.set('passoApresentacao', n); }
      var passos = PASSOS.map(function (p, i) {
        var k = i + 1;
        return h('a', { class: 'step' + (k === n ? ' cur' : '') + (k < n ? ' done' : ''), href: '#/apresentacao/' + k, 'aria-current': k === n ? 'step' : null, 'aria-label': 'Passo ' + k + ': ' + p },
          h('span', { class: 'card-step' + (k < n ? ' done' : (k > n ? ' todo' : '')), 'aria-hidden': 'true' }, String(k)), h('span', { class: 'step-txt' }, p));
      });
      return h('section', { class: 'view view-apresentacao' },
        h('div', { class: 'ap-prov on-navy' },
          h('img', { class: 'assinatura', src: 'assets/brand/bfco-logo-branco.png', alt: 'BF&CO.', width: '200', height: '50' }),
          h('span', { class: 'sum-eyebrow ap-prov-eyebrow' }, 'Apresentação · passo ' + n + ' de ' + PASSOS.length),
          h('h1', { class: 'view-titulo ap-prov-titulo', tabindex: '-1' }, PASSOS[n - 1]),
          h('p', { class: 'ap-prov-sub' }, n === 1 ? 'Conectando a educação ao futuro.' : (n === PASSOS.length ? 'Educação conectada. Oportunidades ampliadas.' : 'Conteúdo deste passo chega na etapa E8 do plano.'))),
        h('nav', { class: 'steps ap-prov-passos', 'aria-label': 'Passos da apresentação' }, passos),
        h('div', { class: 'hint-card' },
          h('span', { class: 'mat', 'aria-hidden': 'true' }, 'slideshow'),
          h('h2', { class: 'hint-title' }, 'Narrativa em construção (etapa E8)'),
          h('p', null, 'A demonstração já está navegável. Entre por um dos cinco perfis para ver telas, dados fictícios e ações simuladas.'),
          h('div', { class: 'btn-row' },
            h('a', { class: 'btn-primary', href: '#/demo' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'group'), 'Explorar a plataforma'),
            n > 1 ? h('a', { class: 'btn-secondary', href: '#/apresentacao/' + (n - 1) }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'arrow_back'), 'Passo anterior') : null,
            n < PASSOS.length ? h('a', { class: 'btn-secondary', href: '#/apresentacao/' + (n + 1) }, 'Próximo passo', h('span', { class: 'mat', 'aria-hidden': 'true' }, 'arrow_forward')) : null)),
        h('p', { class: 'legenda' }, T.avisos.beneficio + '. Nenhuma cidade real, nenhum resultado apresentado como comprovado.'));
    }
  };
  BFCO.views.comum.PASSOS_APRESENTACAO = PASSOS;
})(window.BFCO);
