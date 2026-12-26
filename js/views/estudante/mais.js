/* js/views/estudante/mais.js — E6 "Mais" (#/estudante/mais; PLANO §3.7; CTX §9): atividades, disciplinas, materiais,
   avaliações e portfólio, a partir do mesmo mapa de navegação da sidebar (shell/nav.js), e a BF&CO. Academy em bloco
   separado, rotulada "Formação complementar" (área própria; nunca altera notas nem frequência). Todas as áreas funcionam
   desde a E9b. Kids: linhas maiores. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q, P = BFCO.views.comum.partes, nav = BFCO.shell.nav;
  var INFO = {
    atividades: { familia: 'c-pedag', sub: 'Tarefas da turma e suas entregas', kids: 'Suas tarefas' },
    disciplinas: { familia: 'c-pedag', sub: 'Disciplinas e grade de horários', kids: 'Suas matérias' },
    materiais: { familia: 'c-pedag', sub: 'Materiais de apoio e biblioteca digital', kids: 'Textos e vídeos da turma' },
    avaliacoes: { familia: 'c-pedag', sub: 'Notas e devolutivas liberadas', kids: 'Suas notas' },
    portfolio: { familia: 'c-aluno', sub: 'Seus trabalhos e projetos, só para você', kids: 'Seus trabalhos' },
    academy: { familia: 'c-pedag', sub: 'Cursos online complementares', kids: 'Cursos online' },
    rotina: { familia: 'c-aluno', sub: 'O dia em sequência, com o que vem agora e depois', kids: 'O que vem agora e depois' },
    comunicar: { familia: 'c-aluno', sub: 'Cartões grandes com figura e palavra, lidos em voz alta', kids: 'Mostre o que você quer dizer' },
    acessibilidade: { familia: 'c-aluno', sub: 'Modo calmo, texto ampliado, contraste e leitura em voz alta', kids: 'Deixe a tela do seu jeito' }
  };

  BFCO.views.estudante.mais = {
    titulo: function () { return 'Mais'; },
    descricao: 'Demais áreas do Estudante e a entrada da BF&CO. Academy, em bloco separado e rotulada como formação complementar.',
    render: function (ctx) {
      var ud = q.usuarioDemoAtual(), estId = ud ? ud.ref_id : ctx.store.get('personaEstudante'), kids = P.eKids(estId);
      var tb = q.turmaDoEstudante(estId), linhaAc = q.linhaAcademyDoEstudante(estId);
      var itens = nav.demais('estudante');
      function linha(it) {
        var info = INFO[it.chave] || {};
        return P.linha({ href: it.rota, role: 'listitem', icone: it.icone, familia: info.familia, titulo: it.rotulo, sub: kids ? info.kids : info.sub,
          selos: [it.chave === 'academy' ? ui.pill(T.avisos.formacao, { tom: 'nv', icone: 'auto_stories', sm: true }) : null] });
      }
      var APOIO = ['rotina', 'comunicar', 'acessibilidade'];
      var escola = itens.filter(function (it) { return it.chave !== 'academy' && APOIO.indexOf(it.chave) < 0; }), academy = itens.filter(function (it) { return it.chave === 'academy'; });
      var apoio = itens.filter(function (it) { return APOIO.indexOf(it.chave) >= 0; });
      return h('section', { class: 'view view-mais' + (kids ? ' is-kids' : '') },
        P.cabecalho({ eyebrow: P.eyebrowPerfil(ctx.def, tb ? tb.nome : ''), titulo: 'Mais' }),
        h('section', { class: 'mais-bloco', 'aria-label': 'Escola' }, h('h2', { class: 'mais-titulo' }, 'Escola'), h('div', { class: 'lin-lista card', role: 'list' }, escola.map(linha))),
        h('section', { class: 'mais-bloco', 'aria-label': 'Rotina e acessibilidade' }, h('h2', { class: 'mais-titulo' }, 'Rotina e acessibilidade'), h('div', { class: 'lin-lista card', role: 'list' }, apoio.map(linha))),
        h('section', { class: 'mais-bloco', 'aria-label': 'BF&CO. Academy' }, h('h2', { class: 'mais-titulo' }, 'BF&CO. Academy' + (linhaAc ? ' · linha ' + linhaAc.nome : '')),
          h('div', { class: 'lin-lista card', role: 'list' }, academy.map(linha)),
          kids ? null : h('p', { class: 'small txt-3' }, T.avisos.academySeparada)),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
})(window.BFCO);
