/* js/views/estudante/comunicar.js — E12 "Cartões de comunicação" (#/estudante/comunicar; PLANO §3.10; CTX §22.2; E11a):
   grade de cartões grandes de comunicação alternativa (figura + palavra). Tocar amplia o cartão em tela cheia e lê o
   rótulo em voz alta com a voz do aparelho. Não envia mensagem, não registra o que foi tocado e não avisa ninguém:
   o cartão serve para mostrar a quem está ao lado. Os 12 cartões são genéricos e iguais para todos os estudantes.
   Sem voz em português no aparelho, o cartão amplia do mesmo jeito e a tela diz isso com honestidade. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q, P = BFCO.views.comum.partes;

  function ampliar(cartao, abridor) {
    var camId = null, tituloId = 'caa-cheio-rotulo';
    var aviso = h('p', { class: 'caa-cheio-aviso small txt-3', role: 'status' });
    function ler() {
      aviso.textContent = '';
      ui.ouvir.falar(cartao.rotulo, { chave: 'caa-' + cartao.id, silencioso: true }).then(function (ok) { if (!ok && ui.ouvir.falando() === null) { aviso.textContent = ui.ouvir.suportado() ? 'Este aparelho não tem voz em português instalada. Mostre o cartão a quem está com você.' : 'Este navegador não lê em voz alta. Mostre o cartão a quem está com você.'; } });
    }
    var fechar = h('button', { type: 'button', class: 'btn-secondary', onclick: function () { ui.camadas.fechar(camId, 'fechar'); } }, ui.icone('close'), 'Fechar');
    var no = h('div', { class: 'modal-card caa-cheio', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': tituloId },
      h('div', { class: 'caa-cheio-bd' },
        h('span', { class: 'caa-cheio-pic' }, ui.icone(cartao.icone)),
        h('h2', { class: 'caa-cheio-rotulo', id: tituloId }, cartao.rotulo),
        aviso),
      h('div', { class: 'modal-ft caa-cheio-ft' },
        h('button', { type: 'button', class: 'btn-secondary', onclick: ler }, ui.icone('volume_up'), 'Ouvir de novo'), fechar,
        h('span', { class: 'small txt-3 caa-cheio-nota' }, 'Nada é enviado: o cartão é para mostrar.')));
    camId = ui.camadas.abrir({ conteudo: no, veu: true, tipo: 'modal', abridor: abridor, focoInicial: fechar, aoFechar: function () { ui.ouvir.parar(); } });
    ler();
  }

  BFCO.views.estudante.comunicar = {
    titulo: function () { return 'Cartões de comunicação'; },
    descricao: 'Cartões grandes de comunicação alternativa: tocar amplia e lê em voz alta. Não envia mensagem nem registra o toque.',
    tabelas: ['cartoes_comunicacao'],
    render: function (ctx) {
      var cartoes = q.cartoesComunicacao();
      return h('section', { class: 'view view-comunicar' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def), titulo: 'Cartões de comunicação', sub: 'Toque num cartão para mostrar e ouvir o que você quer dizer.' }),
        h('ul', { class: 'caa', 'aria-label': 'Cartões' }, cartoes.map(function (c) {
          return h('li', null, h('button', { type: 'button', class: 'caa-cartao', id: 'caa-' + c.id, 'aria-haspopup': 'dialog', onclick: function (ev) { ampliar(c, ev.currentTarget); } },
            h('span', { class: 'caa-pic' }, ui.icone(c.icone)), h('span', { class: 'caa-rotulo' }, c.rotulo)));
        })),
        h('div', { class: 'callout info' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'Os cartões não enviam mensagem'),
          h('p', null, 'Tocar só amplia o cartão e lê em voz alta, com a voz deste aparelho. Ninguém é avisado e nada fica registrado. Figuras ilustrativas: um produto real usaria um conjunto de pictogramas validado (a validar).'))),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
})(window.BFCO);
