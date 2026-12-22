/* js/views/academy/curso.js — A3 Detalhe do curso (#/academy/curso/:id; PLANO §3.8; CTX §12.3, §12.4 tela 3): resumo,
   objetivos, módulos com as etapas, duração ilustrativa, critérios de conclusão e a ação única da tela: "Iniciar curso"
   (grava academy_matriculas), "Continuar" (próxima etapa pendente) ou "Ver modelo de certificado" (curso concluído).
   Cursos sem etapas de amostra mostram só a ficha. Curso de outra linha não abre para a persona. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db, P = BFCO.views.comum.partes, A = BFCO.views.academy.partes;

  function modulos(curso, ac, p) {
    return ac.modulos.map(function (m) {
      var aulas = ac.aulas.filter(function (a) { return a.modulo_id === m.id; });
      return h('div', { class: 'acad-mod' },
        h('div', { class: 'acad-mod-hd' }, h('h3', { class: 'acad-mod-titulo' }, 'Módulo ' + m.ordem + ' · ' + m.titulo),
          h('span', { class: 'acad-mod-n' }, aulas.length ? aulas.length + ' ' + T.plural(aulas.length, 'etapa', 'etapas') : 'sem etapas de amostra')),
        aulas.length ? h('ul', { class: 'acad-etapas' }, aulas.map(function (a) {
          var feita = !!(p && p.feitas[a.id]);
          var filhos = [ui.icone(feita ? 'check_circle' : A.iconeTipo(a.tipo)),
            h('span', { class: 'acad-etapa-txt' }, feita ? h('span', { class: 'sr-only' }, 'Concluída: ') : null, a.titulo,
              h('span', { class: 'acad-etapa-tipo' }, T.rotulo('tipoAulaAcademy', a.tipo))),
            h('span', { class: 'acad-etapa-dur' }, A.minutos(a))];
          return h('li', null, p ? h('a', { class: 'acad-etapa' + (feita ? ' is-feita' : ''), href: A.hrefAula(curso.id, a.id) }, filhos)
            : h('span', { class: 'acad-etapa' }, filhos));
        })) : null);
    });
  }

  BFCO.views.academy.curso = {
    titulo: function (ctx) { var cu = db.get('academy_cursos', ctx.params.id); return cu ? cu.titulo : 'Curso'; },
    descricao: 'Ficha do curso livre online: objetivos, módulos, duração ilustrativa e critérios de conclusão. Iniciar ou continuar leva ao ambiente de aula.',
    tabelas: ['academy_matriculas', 'academy_progresso', 'academy_certificados'],
    render: function (ctx) {
      var c = A.contexto(ctx), curso = db.get('academy_cursos', ctx.params.id);
      if (!curso) { return h('section', { class: 'view view-acad' }, A.cabecalho(c, { titulo: 'Curso' }), A.naoEncontrado(c, 'Curso não encontrado', 'Ele não faz parte do catálogo ilustrativo desta demonstração.')); }
      if (!c.linha || curso.linha_id !== c.linha.id) { return h('section', { class: 'view view-acad' }, A.cabecalho(c, { titulo: curso.titulo }), A.foraDaLinha(c, curso)); }
      var linha = db.get('academy_linhas', curso.linha_id), ac = q.aulasDoCurso(curso.id), p = A.progressoDe(c.estId, curso.id);
      var minutosTotal = ac.aulas.reduce(function (s, a) { return s + (a.duracao_min || 0); }, 0);

      var acao, apoio = null;
      if (!ac.aulas.length) {
        acao = h('div', { class: 'callout info' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, 'Sem etapas de amostra'),
          h('p', null, 'Neste catálogo ilustrativo, este curso tem só a ficha: resumo, objetivos e módulos. As etapas ainda serão produzidas.')));
      } else if (!p) {
        acao = h('button', { type: 'button', class: 'btn-primary', id: 'acad-acao', 'data-acao': 'iniciar', 'data-id': curso.id }, ui.icone('play_arrow'), 'Iniciar curso');
        apoio = 'Você pode parar e voltar quando quiser. O progresso fica só nesta área.';
      } else if (p.concluido) {
        acao = [p.certificado ? h('a', { class: 'btn-primary', id: 'acad-acao', href: A.hrefCertificado(c, p.certificado.id) }, ui.icone('workspace_premium'), 'Ver modelo de certificado') : null,
          h('a', { class: 'btn-secondary', href: A.hrefAula(curso.id, ac.aulas[0].id) }, ui.icone('replay'), 'Rever etapas')];
        apoio = 'Curso concluído em ' + D.fmt(p.matricula.concluida_em || D.HOJE) + '.';
      } else {
        acao = h('a', { class: 'btn-primary', id: 'acad-acao', href: A.hrefAula(curso.id, p.proxima.id) }, ui.icone('play_arrow'), p.concluidas ? 'Continuar' : 'Começar');
        apoio = 'Próxima etapa: ' + p.proxima.titulo;
      }

      var cardProgresso = P.card(p ? 'Seu progresso' : 'Para começar', h('div', { class: 'stack' },
        p && p.total ? A.progresso(p) : null,
        p && p.total ? h('p', { class: 'small txt-2' }, p.concluidas + ' de ' + p.total + ' etapas concluídas') : null,
        h('div', { class: 'acad-acao-btns' }, acao),
        apoio ? h('p', { class: 'small txt-3' }, apoio) : null),
        { icone: 'route', familia: 'c-pedag', acoes: p ? ui.selo('academyMatricula', p.situacao, { sm: true }) : null });

      return h('section', { class: 'view view-acad view-acad-curso' + (c.kids ? ' is-kids' : '') },
        h('a', { class: 'lnk acad-voltar', href: '#/academy/catalogo' }, ui.icone('arrow_back'), 'Catálogo'),
        A.cabecalho(c, { titulo: curso.titulo, sub: curso.resumo, direita: ui.seloCatalogo({ sm: true }) }),
        h('div', { class: 'row acad-ficha' },
          ui.pill(linha ? linha.nome + ' · ' + linha.faixa : 'Academy', { familia: 'c-pedag', icone: 'auto_stories' }),
          ui.pill(curso.tema, { icone: 'sell' }),
          ui.pill(T.rotulo('nivelAcademy', curso.nivel), { icone: 'stairs' }),
          ui.pill(A.horas(curso), { icone: 'schedule' }),
          ui.pill('Curso livre online', { icone: 'language' })),
        h('div', { class: 'acad-det' },
          h('div', null,
            P.card('O que você vai aprender', h('ul', { class: 'acad-lista' }, (curso.objetivos || []).map(function (o) { return h('li', null, o); })), { icone: 'flag', familia: 'c-pedag' }),
            P.card('Módulos e etapas', h('div', null, modulos(curso, ac, p)), { icone: 'list_alt', familia: 'c-pedag',
              sub: ac.modulos.length + ' ' + T.plural(ac.modulos.length, 'módulo', 'módulos') + (ac.aulas.length ? ' · ' + ac.aulas.length + ' etapas · ' + minutosTotal + ' min de amostra' : '') })),
          h('div', null,
            cardProgresso,
            P.card('Critérios de conclusão', h('div', { class: 'stack' },
              h('ul', { class: 'acad-lista' }, (curso.criterios_conclusao || []).map(function (k) { return h('li', null, k); })),
              h('p', { class: 'small txt-3' }, 'Ao cumprir os critérios, a demonstração mostra um modelo ilustrativo de certificado, sem validade. Requisitos de emissão: a validar.')),
              { icone: 'task_alt', familia: 'c-pedag' }),
            A.avisoSeparada())),
        A.rodapeLegenda());
    },
    acoes: {
      iniciar: function (ev, el, ctx) {
        var c = A.contexto(ctx), curso = db.get('academy_cursos', el.getAttribute('data-id'));
        if (!curso || c.familia || !c.linha || curso.linha_id !== c.linha.id) { return; }
        var ac = q.aulasDoCurso(curso.id);
        if (!ac.aulas.length) { return; }
        if (!A.matriculaDe(c.estId, curso.id)) { db.insert('academy_matriculas', { estudante_id: c.estId, curso_id: curso.id, iniciada_em: D.HOJE, concluida_em: null }); }
        ui.toast('Curso iniciado na demonstração', { icone: 'play_arrow' });
        BFCO.router.ir(A.hrefAula(curso.id, ac.aulas[0].id));
      }
    }
  };
})(window.BFCO);
