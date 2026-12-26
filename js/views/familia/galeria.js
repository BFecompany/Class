/* js/views/familia/galeria.js — F13 "Galeria" (#/familia/galeria; PLANO §3.6, §6 E9b; CTX §8, §11): álbuns publicados pela
   escola para a família do estudante selecionado (álbum da escola ou da turma dele). NENHUMA foto: cada álbum mostra um
   bloco neutro com o texto "Imagem ilustrativa" (CLAUDE.md regra 5). Álbuns em moderação ou arquivados não aparecem.
   Só leitura: sem download e sem compartilhamento. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes;

  function responsavelAtual() { var ud = q.usuarioDemoAtual(); return ud ? ud.ref_id : 'resp-001'; }
  function cartao(a) {
    var publico = a.publico === 'turma' && a.turma ? 'Turma ' + a.turma.nome : 'Toda a escola';
    return h('article', { class: 'card alb', 'aria-label': 'Álbum ' + a.titulo },
      h('div', { class: 'alb-capa', role: 'img', 'aria-label': 'Imagem ilustrativa: nenhuma foto na demonstração' }, ui.icone('image'), h('span', null, 'Imagem ilustrativa')),
      h('div', { class: 'alb-corpo' },
        h('h2', { class: 'alb-titulo' }, a.titulo),
        h('div', { class: 'row', style: { gap: '6px' } }, ui.pill(publico, { sm: true, icone: a.publico === 'turma' ? 'class' : 'school' })),
        h('p', { class: 'small txt-3' }, a.fotos_qtd + ' ' + T.plural(a.fotos_qtd, 'item previsto', 'itens previstos') + (a.evento ? ' · evento de ' + D.fmtCurta(a.evento.inicio) : ''))));
  }

  BFCO.views.familia.galeria = {
    titulo: function () { return 'Galeria'; },
    descricao: 'Álbuns que a escola publicou para a família do estudante selecionado. A demonstração não tem fotos: cada álbum usa um bloco neutro.',
    tabelas: ['galeria_albuns'],
    render: function (ctx) {
      var respId = responsavelAtual(), estId = ctx.store.get('estudanteFamiliaId'), est = q.estudante(estId);
      if (!est || !q.vinculoAutorizado(respId, estId)) {
        return h('section', { class: 'view' }, P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def), titulo: 'Galeria' }), P.vazio({ icone: 'family_restroom', titulo: 'Nenhum estudante vinculado', texto: 'Escolha um estudante no topo da tela.' }));
      }
      var tb = q.turmaDoEstudante(estId), turma = tb ? q.turma(tb.id) : null, albuns = q.albunsDaFamilia(respId, estId);
      return h('section', { class: 'view view-fam-galeria' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, est.nome + (turma ? ' · ' + turma.escola.nome_curto : '')), titulo: 'Galeria', sub: 'Álbuns de eventos publicados pela escola.' }),
        h('div', { class: 'callout info' }, ui.icone('hide_image'), h('div', null, h('span', { class: 'callout-k' }, 'Sem fotos na demonstração'),
          h('p', null, 'Os álbuns usam blocos neutros no lugar das imagens. No produto, uma foto só é publicada com autorização de uso de imagem da família e depois da moderação da escola.'))),
        albuns.length ? h('div', { class: 'alb-grid' }, albuns.map(cartao))
          : P.vazio({ icone: 'photo_library', titulo: 'Nenhum álbum publicado', texto: (turma ? turma.escola.nome_curto : 'A escola') + ' ainda não publicou álbuns para a família de ' + est.nome + ' nesta demonstração.' }),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios + ' · sem download e sem compartilhamento'));
    }
  };
})(window.BFCO);
