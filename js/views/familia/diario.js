/* js/views/familia/diario.js — F16 "Diário casa–escola" (#/familia/diario; PLANO §3.10, §6 E11b; CTX §22.3, §22.7):
   recados curtos entre a casa e a escola sobre o dia do estudante com plano de apoio: sono, alimentação e como está o
   dia, sempre com pictograma e texto, mais um recado opcional. "Novo registro" (único primário) grava em
   `diario_casa_escola`; a escola vê em Apoios da turma (P9) e no plano (G18), e o que a escola registra lá aparece
   aqui. Não é canal de urgência nem chat: para conversar, a família usa Mensagens (canal institucional). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q;
  var P = BFCO.views.comum.partes, I = BFCO.views.comum.inclusao;

  function responsavelAtual() { var ud = q.usuarioDemoAtual(); return ud ? ud.ref_id : 'resp-001'; }
  function contexto(ctx) {
    var respId = responsavelAtual(), estId = ctx.store.get('estudanteFamiliaId'), est = q.estudante(estId);
    var ok = !!est && q.vinculoAutorizado(respId, estId) && q.temPlanoDeApoio(estId);
    return { respId: respId, est: est, ok: ok };
  }

  BFCO.views.familia.diario = {
    titulo: function () { return 'Diário casa–escola'; },
    descricao: 'Registros curtos de casa e da escola sobre o dia do estudante com plano de apoio, com pictogramas. A família registra; a escola responde com o registro do dia.',
    tabelas: ['diario_casa_escola'],
    render: function (ctx) {
      var c = contexto(ctx);
      if (!c.ok) {
        return h('section', { class: 'view view-fam-diario' }, P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, c.est ? c.est.nome : ''), titulo: 'Diário casa–escola' }),
          P.vazio({ icone: 'edit_note', titulo: 'Diário não disponível', texto: 'O diário casa–escola faz parte do plano de apoio. Não há plano registrado para o estudante selecionado.', acao: { rotulo: 'Voltar ao início', href: '#/familia' } }));
      }
      var registros = q.diarioCasaEscola(c.est.id);
      registros.forEach(function (r) { if (r.autor_tipo === 'escola') { P.lerNotificacao('responsavel', c.respId, 'diario_casa_escola', r.id); } });
      return h('section', { class: 'view view-fam-diario' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, c.est.nome), titulo: 'Diário casa–escola', sub: 'Recados curtos entre a sua casa e a escola sobre o dia de ' + c.est.nome + '.',
          direita: h('button', { type: 'button', class: 'btn-primary', id: 'btn-dce-novo', 'data-acao': 'novoRegistro', 'aria-haspopup': 'dialog' }, ui.icone('add'), 'Novo registro') }),
        I.diarioLista(registros, { meuTipo: 'familia', rotulo: 'Registros do diário casa–escola de ' + c.est.nome }),
        h('div', { class: 'callout' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'Para que serve'),
          h('p', null, 'O diário ajuda a escola a preparar o dia. Não é um canal de urgência. Para conversar com a escola, use Mensagens.'))),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios + ' · ' + T.avisos.nenhumEnvio));
    },
    acoes: {
      novoRegistro: function (ev, el, ctx) {
        var c = contexto(ctx);
        if (c.ok) { I.abrirDiario(el, { estudante: c.est, autorTipo: 'familia', autorId: c.respId, idRefoco: 'btn-dce-novo' }); }
      }
    }
  };
})(window.BFCO);
