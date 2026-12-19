/* js/shell/base.js — shell PROVISÓRIO da etapa E1: cabeçalho com marca e contexto, menu do perfil como chips e o
   contêiner .view-root da view. Sidebar com três estados, topbar, sino, barra inferior mobile e mockup de aparelho
   chegam na E2 (shell/desktop.js, mobile.js, aparelho.js), que substituem BFCO.shell.montar mantendo o contrato:
   montar({ def, ctx, no, titulo }) · emCelular() · montarPaginaCheia({ def, ctx, no, titulo, voltar }). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, T = BFCO.textos, nav = BFCO.shell.nav;

  function emCelular() { return window.matchMedia('(max-width: 599px)').matches; }

  function logo(area) {
    var academy = area === 'academy';
    return h('a', { class: 'logo', href: academy ? '#/academy' : '#/apresentacao/1', 'aria-label': academy ? 'BF&CO. Academy, início' : 'BF&CO. Class, início da apresentação' },
      h('span', { class: 'logo-mark', 'aria-hidden': 'true' }),
      h('span', { class: 'logo-name' }, 'BF&CO. ', h('span', { class: 'logo-name-light' }, academy ? 'Academy' : 'Class')));
  }

  function contexto(def) {
    var perfil = def.perfil, st = BFCO.store, q = BFCO.q, partes = [];
    if (!perfil) { return null; }
    var ud = q.usuarioDemoAtual();
    var info = T.perfis[perfil];
    partes.push(h('span', { class: 'pill sm ' + info.familia }, h('span', { class: 'mat', 'aria-hidden': 'true' }, info.icone), info.curto));
    if (ud) { partes.push(h('span', { class: 'shell-prov-persona' }, ud.rotulo)); }
    var ctxTxt = null;
    if (perfil === 'gestao') { var e = q.escola(st.get('escolaId')); ctxTxt = e ? e.nome_curto : null; }
    else if (perfil === 'professor') { var t = q.turma(st.get('turmaId')); ctxTxt = t ? t.nome + ' · ' + t.escola.nome_curto : null; }
    else if (perfil === 'familia') { var ef = q.estudante(st.get('estudanteFamiliaId')); var tf = q.turmaDoEstudante(st.get('estudanteFamiliaId')); ctxTxt = ef ? ef.nome + (tf ? ' · ' + q.turma(tf.id).escola.nome_curto : '') : null; }
    else if (perfil === 'estudante') { var te = q.turmaDoEstudante(st.get('personaEstudante')); ctxTxt = te ? q.turma(te.id).nome + ' · ' + q.turma(te.id).escola.nome_curto : null; }
    else if (perfil === 'secretaria') { var rede = BFCO.db.select('rede')[0]; ctxTxt = rede ? rede.nome : null; }
    if (ctxTxt) { partes.push(h('span', { class: 'shell-prov-ctx-txt' }, ctxTxt)); }
    if (def.area === 'academy') { partes.push(h('span', { class: 'pill nv sm' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'workspace_premium'), T.avisos.formacao)); }
    return h('div', { class: 'shell-prov-ctx' }, partes);
  }

  function menu(def) {
    var chaveMenu = def.area === 'academy' ? 'academy' : def.perfil;
    if (!chaveMenu) { return null; }
    var itens = nav.itens(chaveMenu);
    if (!itens.length) { return null; }
    var ativo = nav.itemAtivo(chaveMenu, def);
    return h('nav', { class: 'shell-prov-nav', 'aria-label': 'Menu do perfil ' + (def.area === 'academy' ? 'Academy' : T.perfis[def.perfil].curto) },
      itens.map(function (it) {
        var eAtivo = ativo && ativo.chave === it.chave;
        return h('a', { class: 'filter-chip' + (eAtivo ? ' active' : ''), href: it.rota, 'aria-current': eAtivo ? 'page' : null },
          h('span', { class: 'mat', 'aria-hidden': 'true' }, it.icone), it.rotulo);
      }));
  }

  function montar(args) {
    var def = args.def, app = document.getElementById('app');
    if (!app) { return; }
    var layout = def.layout || 'desktop';
    var cabecalho = h('header', { class: 'shell-prov-hd' },
      logo(def.area),
      def.perfil ? contexto(def) : h('nav', { class: 'shell-prov-ctx', 'aria-label': 'Navegação da demonstração' },
        h('a', { class: 'lnk', href: '#/apresentacao/1' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'slideshow'), 'Apresentação'),
        h('a', { class: 'lnk', href: '#/demo' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'group'), 'Explorar a plataforma')));
    var raiz = h('div', { class: 'shell-prov', 'data-layout': layout, 'data-area': def.area || 'comum' },
      cabecalho,
      menu(def),
      h('main', { id: 'conteudo', class: 'view-root', 'data-layout': layout, tabindex: '-1' }, args.voltar ? h('a', { class: 'lnk shell-prov-voltar', href: args.voltar }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'arrow_back'), 'Voltar') : null, args.no),
      h('footer', { class: 'shell-prov-ft' }, h('span', { class: 'small txt-2' }, 'Shell provisório da etapa E1. Sidebar, topbar, barra inferior e mockup de aparelho chegam na E2.')));
    BFCO.dom.limpar(app).appendChild(raiz);
  }
  function montarPaginaCheia(args) { montar(args); }

  BFCO.shell.montar = montar;
  BFCO.shell.montarPaginaCheia = montarPaginaCheia;
  BFCO.shell.emCelular = emCelular;
})(window.BFCO);
