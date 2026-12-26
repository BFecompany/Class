/* js/views/familia/mais.js — F8 "Mais" (#/familia/mais; PLANO §3.6; CTX §8): tudo o que não cabe nas quatro abas, a
   partir do mesmo mapa de navegação da sidebar (shell/nav.js): boletim e frequência, merenda, documentos, autorizações,
   galeria, transporte, Academy e configurações. Todas as áreas funcionam desde a E9b: nenhum link morto. A Academy aparece em bloco próprio, como formação
   complementar. Linhas de 56px (alvo de toque ≥ 44px). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q, P = BFCO.views.comum.partes, nav = BFCO.shell.nav, db = BFCO.db;
  var INFO = {
    boletim: { familia: 'c-pedag', sub: 'Notas publicadas e presença por bimestre' },
    planoApoio: { familia: 'c-aluno', sub: 'Metas combinadas com a escola e como está indo' },
    diario: { familia: 'c-com', sub: 'Recados curtos entre a casa e a escola' },
    merenda: { familia: 'c-oper', sub: 'Cardápio do dia e da semana' },
    documentos: { familia: 'c-equipe', sub: 'Declarações e justificativas de ausência' },
    autorizacoes: { familia: 'c-com', sub: 'Passeios, eventos e confirmações' },
    galeria: { familia: 'c-com', sub: 'Fotos de eventos, só com autorização' },
    transporte: { familia: 'c-oper', sub: 'Rota, horários e avisos; sem localização' },
    academy: { familia: 'c-pedag', sub: 'Progresso nos cursos complementares' },
    configuracoes: { familia: 'c-equipe', sub: 'Notificações e canais de atendimento' },
    acessibilidade: { familia: 'c-aluno', sub: 'Texto ampliado, contraste, linguagem simples, Libras e leitura em voz alta' }
  };

  BFCO.views.familia.mais = {
    titulo: function () { return 'Mais'; },
    descricao: 'Lista das demais áreas da Família. Boletim, merenda, documentos e justificativas, autorizações, galeria, transporte, Academy (se o vínculo autorizar) e configurações.',
    tabelas: ['vinculos', 'peis'],
    render: function (ctx) {
      var ud = q.usuarioDemoAtual(), respId = ud ? ud.ref_id : 'resp-001', estId = ctx.store.get('estudanteFamiliaId'), est = q.estudante(estId);
      var vinculo = db.um('vinculos', { responsavel_id: respId, estudante_id: estId });
      var itens = nav.demais('familia').filter(function (it) { return it.chave !== 'academy' || (vinculo && vinculo.pode_ver_academy); });
      function linha(it) {
        var info = INFO[it.chave] || {};
        return P.linha({ href: it.rota, role: 'listitem', icone: it.icone, familia: info.familia, titulo: it.rotulo, sub: info.sub,
          selos: [it.chave === 'academy' ? ui.pill(T.avisos.formacao, { tom: 'nv', icone: 'auto_stories', sm: true }) : null] });
      }
      var escola = itens.filter(function (it) { return it.chave !== 'academy' && it.chave !== 'configuracoes' && it.chave !== 'acessibilidade'; });
      var academy = itens.filter(function (it) { return it.chave === 'academy'; });
      var conta = itens.filter(function (it) { return it.chave === 'configuracoes' || it.chave === 'acessibilidade'; });
      function bloco(titulo, lista) { return lista.length ? h('section', { class: 'mais-bloco', 'aria-label': titulo }, h('h2', { class: 'mais-titulo' }, titulo), h('div', { class: 'lin-lista card', role: 'list' }, lista.map(linha))) : null; }

      return h('section', { class: 'view view-mais' },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, est ? est.nome : ''), titulo: 'Mais', sub: est ? 'Tudo sobre ' + est.nome + ' que não está nas abas.' : null }),
        bloco('Escola', escola),
        bloco('Formação complementar', academy),
        bloco('Conta', conta),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
})(window.BFCO);
