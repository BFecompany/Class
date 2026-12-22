/* js/views/academy/home.js — A1 Home da BF&CO. Academy (#/academy; PLANO §3.8; CTX §12.4 tela 1): proposta de valor,
   "Continuar aprendendo", linhas Kids / Junior / Future (a Professional é só citada, sem link), destaques do catálogo
   da linha da persona e o aviso de catálogo ilustrativo. Só leitura. Sem compra, publicidade, pontos ou ranking. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, q = BFCO.q, db = BFCO.db, P = BFCO.views.comum.partes, A = BFCO.views.academy.partes;

  BFCO.views.academy.home = {
    titulo: function () { return 'BF&CO. Academy'; },
    descricao: 'Entrada da área de formação complementar, separada do currículo da escola: continuar o curso em andamento, conhecer as linhas por faixa etária e ver destaques do catálogo ilustrativo.',
    tabelas: ['academy_matriculas', 'academy_progresso', 'academy_certificados'],
    render: function (ctx) {
      var c = A.contexto(ctx);
      var andamento = A.emAndamento(c.estId), foco = andamento[0] || null;
      var cursosLinha = c.linha ? q.cursosDaLinha(c.linha.id) : [];
      var destaques = cursosLinha.filter(function (cu) { return !A.matriculaDe(c.estId, cu.id); }).slice(0, c.kids ? 2 : 3);
      var linhas = db.select('academy_linhas', { oferta_escolar: true }), profissional = db.um('academy_linhas', { oferta_escolar: false });

      var destaque = foco && foco.proxima
        ? h('a', { class: 'destaque', href: A.hrefAula(foco.curso.id, foco.proxima.id) },
          h('span', { class: 'destaque-eyebrow' }, 'Continuar aprendendo'),
          h('span', { class: 'destaque-titulo' }, foco.curso.titulo),
          h('span', { class: 'destaque-meta' }, foco.concluidas + ' de ' + foco.total + ' etapas concluídas (' + foco.pct + '%) · próxima: ' + foco.proxima.titulo),
          h('span', { class: 'destaque-acao' }, 'Continuar', ui.icone('arrow_forward')))
        : h('a', { class: 'destaque is-livre', href: '#/academy/catalogo' },
          h('span', { class: 'destaque-eyebrow' }, 'Comece por aqui'),
          h('span', { class: 'destaque-titulo' }, 'Escolha um curso no catálogo'),
          h('span', { class: 'destaque-meta' }, 'Você avança no seu ritmo, etapa por etapa.'),
          h('span', { class: 'destaque-acao' }, 'Abrir catálogo', ui.icone('arrow_forward')));

      var outros = andamento.slice(1);
      var cardOutros = outros.length ? P.card('Também em andamento', h('div', { class: 'stack' }, outros.map(function (p) {
        return h('a', { class: 'acad-linha-curso', href: A.hrefCurso(p.curso.id) },
          h('span', { class: 'acad-linha-curso-nome' }, p.curso.titulo), A.progresso(p, { classe: 'sm' }));
      })), { icone: 'auto_stories', familia: 'c-pedag', rodape: h('a', { class: 'lnk', href: '#/academy/minha-formacao' }, 'Ver minha formação', ui.icone('arrow_forward')) }) : null;

      var secLinhas = h('section', { class: 'acad-sec', 'aria-labelledby': 'acad-h-linhas' },
        h('h2', { class: 'acad-sec-titulo', id: 'acad-h-linhas' }, c.kids ? 'Linhas da Academy' : 'Linhas por faixa etária'),
        h('div', { class: 'acad-grade g3' }, linhas.map(function (l) {
          var sua = c.linha && l.id === c.linha.id;
          return h('div', { class: 'card acad-linha' },
            h('div', { class: 'acad-linha-hd' }, ui.cti('auto_stories', 'c-pedag'),
              h('div', null, h('h3', { class: 'acad-linha-nome' }, l.nome), h('span', { class: 'acad-linha-faixa' }, l.faixa)),
              sua ? ui.pill('Sua linha', { tom: 'nv', icone: 'person', sm: true }) : null),
            h('p', { class: 'acad-linha-desc' }, l.descricao),
            sua ? h('a', { class: 'lnk', href: '#/academy/catalogo' }, 'Ver cursos desta linha', ui.icone('arrow_forward')) : h('span', { class: 'small txt-3' }, 'Disponível para estudantes dessa faixa etária.'));
        })),
        profissional && !c.kids ? h('p', { class: 'small txt-3' }, 'A ' + profissional.nome + ' é uma oferta independente para adultos, fora da oferta escolar, e não faz parte desta área.') : null);

      var secDestaques = destaques.length ? h('section', { class: 'acad-sec', 'aria-labelledby': 'acad-h-dest' },
        h('div', { class: 'acad-sec-hd' }, h('h2', { class: 'acad-sec-titulo', id: 'acad-h-dest' }, 'Destaques do catálogo'), ui.seloCatalogo({ sm: true })),
        h('div', { class: 'acad-grade g3' }, destaques.map(function (cu) { return A.cardCurso(cu, c); })),
        h('a', { class: 'btn-secondary acad-sec-acao', href: '#/academy/catalogo' }, ui.icone('auto_stories'), 'Ver catálogo completo')) : null;

      return h('section', { class: 'view view-acad view-acad-home' + (c.kids ? ' is-kids' : '') },
        A.cabecalho(c, { titulo: c.kids ? 'Olá, ' + c.primeiroNome + '! Vamos aprender?' : 'BF&CO. Academy',
          sub: c.kids ? 'Cursos online para aprender brincando com lógica e criatividade, no seu ritmo.' : 'Cursos livres online de formação complementar, produzidos pela BF&CO. Você escolhe um curso da sua linha, avança no seu ritmo e acompanha o próprio progresso.' }),
        destaque,
        cardOutros,
        secDestaques,
        secLinhas,
        h('div', { class: 'callout info' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, T.avisos.catalogo), h('p', null, 'Os cursos mostrados são exemplos: temas, nomes e cargas horárias ainda serão validados. ' + T.avisos.academySeparada))),
        A.rodapeLegenda());
    }
  };
})(window.BFCO);
