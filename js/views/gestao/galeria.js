/* js/views/gestao/galeria.js — G15 Galeria (#/gestao/galeria; PLANO §3.4, §6 E9a; CTX §10, §11): álbuns de eventos com
   público (turma ou escola) e moderação. NENHUMA foto: cada álbum mostra um bloco neutro com o texto "Imagem ilustrativa"
   (CLAUDE.md regra 5: nenhum dado pessoal real). Mudar a situação (em moderação → publicado → arquivado) é simulado. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db;
  var P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, O = BFCO.views.comum.oper;
  var SITUACOES = ['em_moderacao', 'publicado', 'arquivado'];

  function cartaoAlbum(a) {
    var publico = a.publico === 'turma' && a.turma ? 'Turma ' + a.turma.nome : 'Toda a escola';
    return h('article', { class: 'card alb', 'aria-label': 'Álbum ' + a.titulo },
      h('div', { class: 'alb-capa', role: 'img', 'aria-label': 'Imagem ilustrativa: nenhuma foto na demonstração' }, ui.icone('image'), h('span', null, 'Imagem ilustrativa')),
      h('div', { class: 'alb-corpo' },
        h('h2', { class: 'alb-titulo' }, a.titulo),
        h('div', { class: 'row', style: { gap: '6px' } }, ui.selo('galeria', a.situacao, { sm: true }), ui.pill(publico, { sm: true, icone: a.publico === 'turma' ? 'class' : 'school' })),
        h('p', { class: 'small txt-3' }, G.plural(a.fotos_qtd, 'item previsto', 'itens previstos') + (a.evento ? ' · evento de ' + D.fmtCurta(a.evento.inicio) : ' · sem evento vinculado')),
        h('div', { class: 'det-acoes' }, O.btnSituacao({ id: 'alb-sit-' + a.id, dominio: 'galeria', valores: SITUACOES, atual: a.situacao, alvo: 'álbum ' + a.titulo, aoEscolher: function (v) { db.update('galeria_albuns', a.id, { situacao: v }); ui.toast(T.toasts.situacaoAtualizada + ': ' + T.situacao('galeria', v).rotulo.toLowerCase() + '. Nenhuma foto foi publicada.', { icone: 'photo_library' }); } }))));
  }

  BFCO.views.gestao.galeria = {
    titulo: function () { return 'Galeria'; },
    tabelas: ['galeria_albuns'],
    render: function (ctx) {
      var local = ctx.local, escola = G.escolaAtual(ctx), nominal = G.temNominal(escola.id);
      local.filtro = local.filtro || 'todos';
      var cabecalho = P.cabecalho({ eyebrow: G.eyebrow(ctx), titulo: 'Galeria', sub: 'Álbuns de eventos da unidade, com público definido e moderação antes de publicar.' });
      var aviso = G.callout('info', 'hide_image', 'Sem fotos na demonstração', 'Os álbuns usam blocos neutros no lugar das imagens. No produto, uma foto só é publicada com autorização de uso de imagem da família e depois da moderação da escola, para o público definido no álbum.');
      if (!nominal) {
        return h('section', { class: 'view view-gestao-galeria' }, cabecalho, aviso, G.hintNominal({ complemento: 'e não lista álbuns' }), h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
      }
      var todos = q.albunsDaEscola(escola.id), grade = h('div', { class: 'alb-grid' });
      function conta(s) { return todos.filter(function (a) { return a.situacao === s; }).length; }
      function desenhar() {
        var lista = todos.filter(function (a) { return local.filtro === 'todos' || a.situacao === local.filtro; });
        BFCO.dom.limpar(grade);
        if (!lista.length) { grade.appendChild(P.vazio({ icone: 'photo_library', titulo: 'Nenhum álbum neste filtro', texto: 'Troque o filtro para ver os outros álbuns.' })); }
        lista.forEach(function (a) { grade.appendChild(cartaoAlbum(a)); });
        return lista;
      }
      function resumo(l) { return G.plural(l.length, 'álbum', 'álbuns'); }
      var lista = desenhar();
      var filtros = ui.filtros({ chips: [{ chave: 'todos', rotulo: 'Todos', contagem: todos.length }].concat(SITUACOES.map(function (s) { var t = T.situacao('galeria', s); return { chave: s, rotulo: t.rotulo, icone: t.icone, contagem: conta(s) }; })),
        ativo: local.filtro, rotuloChips: 'Filtrar álbuns por situação', resumo: resumo(lista), aoEscolher: function (c) { local.filtro = c; filtros.resumo(resumo(desenhar())); } });
      return h('section', { class: 'view view-gestao-galeria' }, cabecalho, aviso, filtros.el, grade,
        G.callout(null, 'lock', 'Público do álbum', 'Álbum de turma aparece só para as famílias daquela turma; álbum da escola, para as famílias da unidade. Não há download em lote nem compartilhamento público.'),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    },
    acoes: { usarHorizonte: G.usarHorizonte }
  };
})(window.BFCO);
