/* js/shell/layout.js — decide qual shell monta cada rota (PLANO §1.13) e expõe o contrato usado pelo roteador:
   BFCO.shell.montar({ def, ctx, no, titulo, view }) · montarPaginaCheia({ …, voltar }) · emCelular().
   - rota com shell 'apresentacao': casca da apresentação (js/apresentacao/apresentacao.js), sem faixa de demonstração;
   - layout desktop (Secretaria, Gestão, Professor, comuns): shell desktop (sidebar + topbar);
   - layout mobile (Família, Estudante, Academy): viewport < 600px → shell mobile sem moldura;
     store.layoutMobile = 'web' → shell desktop com os itens do perfil; 'celular' → palco com mockup de aparelho.
   emCelular() = viewport estreita ou layoutMobile 'celular' (rota-janela vira página cheia com "Voltar", PLANO §1.8). */
(function (BFCO) {
  'use strict';
  function estreito() { return window.matchMedia('(max-width: 599px)').matches; }
  function emCelular() { return estreito() || BFCO.store.get('layoutMobile') === 'celular'; }
  function montar(args) {
    var def = args.def;
    // A apresentação (E8) tem casca própria e fica fora da demonstração: sem faixa, sem sidebar (CTX §17: apresentação × demonstração)
    var apresentando = def.shell === 'apresentacao' && !!BFCO.apresentacao;
    document.documentElement.classList.toggle('ap-ativa', apresentando);
    if (apresentando) { BFCO.apresentacao.montar(args); return; }
    if ((def.layout || 'desktop') === 'mobile') {
      if (estreito()) { BFCO.shell.mobile.montarViewport(args); return; }
      if (BFCO.store.get('layoutMobile') === 'web') { BFCO.shell.desktop.montar(args); return; }
      BFCO.shell.aparelho.montar(args);
      return;
    }
    BFCO.shell.desktop.montar(args);
  }
  function montarPaginaCheia(args) { montar(args); }

  // Cruzar os 600px troca de shell: recarrega a rota atual (janela ↔ página cheia, mockup ↔ viewport)
  var mq = window.matchMedia('(max-width: 599px)');
  mq.addEventListener('change', function () { if (BFCO.router && BFCO.router.atual()) { BFCO.router.recarregar(); } });

  BFCO.shell.montar = montar;
  BFCO.shell.montarPaginaCheia = montarPaginaCheia;
  BFCO.shell.emCelular = emCelular;
  BFCO.shell.estreito = estreito;
})(window.BFCO);
