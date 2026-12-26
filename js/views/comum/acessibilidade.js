/* js/views/comum/acessibilidade.js — painel "Acessibilidade" em página (PLANO §1.18, §3.10; CTX §22.2; E11a).
   Não é tela do inventário: é o mesmo painel do popover do shell desktop, aberto como página cheia com "Voltar" no
   celular (#/familia/acessibilidade, #/estudante/acessibilidade, #/academy/acessibilidade) e como janela no layout web.
   As seis chaves gravam em `preferencias_acessibilidade` da persona em uso e mudam a tela na hora. O estado de cada
   chave aparece em texto (Ligado/Desligado). A tela não pergunta nem mostra o motivo de nenhuma escolha. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos;

  var view = {
    titulo: function () { return 'Acessibilidade'; },
    descricao: 'Preferências de acessibilidade da persona em uso: modo calmo, texto ampliado, alto contraste, linguagem simples, Libras e ouvir em voz alta.',
    render: function () {
      var voz = ui.ouvir.suportado();
      return h('div', { class: 'det a11y-pagina' },
        h('p', { class: 'det-texto' }, 'Deixe as telas do jeito que funciona melhor para você. Cada chave muda a tela na hora e pode ser desligada quando quiser.'),
        BFCO.a11y.chaves({ prefixo: 'a11y-pg-' }),
        h('div', { class: 'callout info' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'Preferências simuladas'),
          h('p', null, BFCO.a11y.nota() + ' O quadro de Libras é ilustrativo: não há vídeo nesta demonstração.' + (voz ? ' A leitura em voz alta usa só a voz instalada neste aparelho; nada vai para a internet.' : ' Este navegador não lê em voz alta.')))),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
  BFCO.views.familia.acessibilidade = view;
  BFCO.views.estudante.acessibilidade = view;
  BFCO.views.academy.acessibilidade = view;
})(window.BFCO);
