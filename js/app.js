/* js/app.js — inicialização (PLANO §1.3, §1.4): BFCO.dev, store.init(), db.reset(), verificação em modo dev,
   registro das rotas (shell/nav.js), faixa de demonstração e router.start(). "Reiniciar demonstração" restaura
   dataset e estado e re-renderiza a rota atual (PLANO §1.7). Cada arquivo anterior só registra; quem executa é este. */
(function (BFCO) {
  'use strict';

  BFCO.dev = /[?&]dev=1(&|$)/.test(window.location.search);

  function registrarRotas() {
    BFCO.shell.nav.ROTAS.forEach(function (r) {
      BFCO.router.add(r.p, Object.assign({}, r, {
        view: function (def) { var g = BFCO.views[def.grupo]; return g ? g[def.viewNome] : null; }
      }));
    });
  }

  function iniciar() {
    BFCO.store.init();
    BFCO.db.reset();
    if (BFCO.dev) {
      var r = BFCO.db.verificar();
      if (window.console) {
        (r.ok ? console.info : console.error)('[BFCO] verificação do dataset: ' + (r.ok ? 'OK' : r.falhas + ' falha(s)') + ' em ' + r.total + ' asserções · soma do seed ' + r.soma);
      }
      BFCO.ultimaVerificacao = r;
    }
    registrarRotas();
    BFCO.shell.faixa.montar(document.getElementById('faixa-demo'));
    var pular = document.getElementById('pular-conteudo');
    if (pular) { pular.addEventListener('click', function () { var c = document.getElementById('conteudo'); if (c) { BFCO.dom.focoSeguro(c); } }); }
    BFCO.router.start();
  }

  function reiniciar() {
    if (BFCO.ui && BFCO.ui.camadas) { BFCO.ui.camadas.fecharTodas('reinicio'); }
    BFCO.db.reset();
    BFCO.store.reset();
    BFCO.bus.emit('demo:reiniciada', {});
    BFCO.ui.toast(BFCO.textos.toasts.demoReiniciada, { icone: 'restart_alt' });
  }

  BFCO.app = { iniciar: iniciar, reiniciar: reiniciar };

  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', iniciar); }
  else { iniciar(); }
})(window.BFCO);
