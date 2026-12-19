/* js/ui/janela.js — janela centralizada (.win; DS §5.24, §10.4; PLANO §1.10): formulários e detalhes longos.
   Larguras 560 (formulário) · 720 (detalhe) · 880 (documento). Cabeçalho e rodapé fixos, corpo rolável; véu navy com blur;
   Tab circula dentro; Esc fecha a camada do topo e devolve o foco a quem abriu (pilha BFCO.ui.camadas). Nunca abre pela direita.
   var j = BFCO.ui.janela.abrir({ titulo, subtitulo, icone, familia, largura, corpo (nó), rodape (nó|[nós]), focoInicial, abridor,
                                  aoFechar(motivo), fecharForaOk, sujo() → bool (pede confirmação antes de descartar), descricaoId });
   j.el, j.corpo, j.fechar(motivo), j.trocarCorpo(nó), j.definirRodape(nó). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui;
  var seq = 0;

  function abrir(opts) {
    opts = opts || {};
    var idTitulo = 'win-t-' + (++seq), idSub = 'win-s-' + seq;
    var largura = opts.largura === 880 ? 'w-880' : (opts.largura === 720 ? 'w-720' : '');
    var camId = null, fechando = false;

    function pedirFechar(motivo) {
      if (fechando) { return; }
      if (opts.sujo && opts.sujo() && motivo !== 'rota' && motivo !== 'reinicio') {
        ui.modal.confirmar({ titulo: 'Descartar alterações?', texto: 'O que foi preenchido nesta janela será perdido. Nada é salvo fora da demonstração.', confirmar: 'Descartar', cancelar: 'Continuar editando', perigo: true, abridor: btnFechar })
          .then(function (ok) { if (ok) { fechando = true; ui.camadas.fechar(camId, motivo || 'fechar'); } });
        return;
      }
      fechando = true;
      ui.camadas.fechar(camId, motivo || 'fechar');
    }
    var btnFechar = h('button', { type: 'button', class: 'btn-icon lg', 'aria-label': 'Fechar', onclick: function () { pedirFechar('fechar'); } }, ui.icone('close'));
    var cabecalho = h('div', { class: 'win-hd' },
      opts.icone ? ui.cti(opts.icone, opts.familia || null) : null,
      h('div', { style: { minWidth: '0' } }, h('h2', { class: 'win-title', id: idTitulo }, opts.titulo || ''), opts.subtitulo ? h('div', { class: 'win-sub', id: idSub }, opts.subtitulo) : null),
      btnFechar);
    var corpo = h('div', { class: 'win-bd' }, opts.corpo);
    var rodape = opts.rodape ? h('div', { class: 'win-ft' }, opts.rodape) : null;
    var win = h('div', { class: 'win ' + largura + (opts.classe ? ' ' + opts.classe : ''), role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': idTitulo, 'aria-describedby': opts.subtitulo ? idSub : (opts.descricaoId || null) }, cabecalho, corpo, rodape);
    camId = ui.camadas.abrir({
      conteudo: win, veu: true, tipo: 'janela', focoInicial: opts.focoInicial || btnFechar, abridor: opts.abridor || null,
      fecharForaOk: opts.fecharForaOk,
      interceptarFechar: function (motivo) { if (motivo === 'esc' || motivo === 'fora') { pedirFechar(motivo); return false; } return true; },
      aoFechar: function (motivo) { if (opts.aoFechar) { opts.aoFechar(motivo); } }
    });
    return {
      id: camId, el: win, corpo: corpo,
      fechar: function (motivo) { pedirFechar(motivo || 'fechar'); },
      trocarCorpo: function (no) { BFCO.dom.limpar(corpo).appendChild(no); },
      definirRodape: function (no) { if (!rodape) { rodape = h('div', { class: 'win-ft' }); win.appendChild(rodape); } BFCO.dom.limpar(rodape); BFCO.dom.anexar(rodape, no); }
    };
  }
  ui.janela = { abrir: abrir };
})(window.BFCO);
