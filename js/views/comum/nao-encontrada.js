/* js/views/comum/nao-encontrada.js — C3 tela não encontrada (#/nao-encontrada). O endereço tentado entra só por textContent. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h;

  BFCO.views.comum.naoEncontrada = {
    titulo: function () { return 'Tela não encontrada'; },
    render: function () {
      var tentado = BFCO.router.ultimaDesconhecida() || '';
      return h('section', { class: 'view view-nao-encontrada' },
        h('h1', { class: 'view-titulo sr-only', tabindex: '-1' }, 'Tela não encontrada'),
        h('div', { class: 'hint-card' },
          h('span', { class: 'mat', 'aria-hidden': 'true' }, 'help'),
          h('h2', { class: 'hint-title' }, 'Esta tela não existe na demonstração'),
          h('p', null, tentado ? 'O endereço abaixo não corresponde a nenhuma tela do protótipo.' : 'O endereço não corresponde a nenhuma tela do protótipo.'),
          tentado ? h('code', { class: 'nao-encontrada-rota' }, tentado) : null,
          h('div', { class: 'btn-row' },
            h('a', { class: 'btn-primary', href: '#/demo' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'group'), 'Explorar a plataforma'),
            h('a', { class: 'btn-secondary', href: '#/apresentacao/1' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'slideshow'), 'Apresentação'))));
    }
  };
})(window.BFCO);
