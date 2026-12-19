/* js/ui/selo.js — selos de situação (.pill: sempre ícone + texto, DS §10.3) e avisos fixos do protótipo.
   BFCO.ui.selo('frequencia', 'presente', { sm }) lê textos.situacao; BFCO.ui.pill('Texto', { tom, icone, sm, familia }).
   BFCO.ui.seloDemo() = "Demonstração · dados fictícios" (CLAUDE.md regra 4); BFCO.ui.seloFormacao() = Academy. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, T = BFCO.textos, ui = BFCO.ui;

  function pill(texto, opts) {
    opts = opts || {};
    var cls = 'pill' + (opts.tom ? ' ' + opts.tom : '') + (opts.familia ? ' ' + opts.familia : '') + (opts.sm ? ' sm' : '') + (opts.mono ? ' mono' : '') + (opts.classe ? ' ' + opts.classe : '');
    return h('span', { class: cls, title: opts.title || null }, opts.icone ? ui.icone(opts.icone) : null, texto);
  }
  function selo(dominio, valor, opts) {
    var s = T.situacao(dominio, valor);
    return pill(s.rotulo, Object.assign({ tom: s.tom, icone: s.icone }, opts || {}));
  }
  function seloDemo(opts) { opts = opts || {}; return pill(opts.curto ? T.avisos.demoCurto : T.avisos.demo, { tom: 'nv', icone: 'science', sm: opts.sm, classe: opts.classe }); }
  function seloFormacao(opts) { return pill(T.avisos.formacao, { tom: 'nv', icone: 'workspace_premium', sm: opts && opts.sm }); }
  function seloCatalogo(opts) { return pill(T.avisos.catalogo, { tom: 'nv', icone: 'auto_stories', sm: opts && opts.sm }); }
  function seloModelo(opts) { return pill('Modelo ilustrativo', { tom: 'nv', icone: 'workspace_premium', sm: opts && opts.sm }); }

  ui.pill = pill;
  ui.selo = selo;
  ui.seloDemo = seloDemo;
  ui.seloFormacao = seloFormacao;
  ui.seloCatalogo = seloCatalogo;
  ui.seloModelo = seloModelo;
})(window.BFCO);
