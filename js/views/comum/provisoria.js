/* js/views/comum/provisoria.js — página provisória por perfil (PLANO §6 E1): título + "Em construção nesta etapa"
   com .hint-card, e um resumo dos dados que a tela definitiva vai mostrar (prova de que db, consultas e store estão ligados).
   Nenhum link morto: toda rota do inventário cai aqui até a etapa que a implementa. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, T = BFCO.textos, D = BFCO.datas;

  function selo() { return h('span', { class: 'pill nv' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'science'), T.avisos.demo); }
  function situacao(dominio, valor, sm) {
    var s = T.situacao(dominio, valor);
    return h('span', { class: 'pill ' + s.tom + (sm ? ' sm' : '') }, h('span', { class: 'mat', 'aria-hidden': 'true' }, s.icone), s.rotulo);
  }
  function stat(icone, familia, rotulo, valor, detalhe) {
    return h('div', { class: 'ind-stat' },
      h('div', { class: 'ind-k' }, h('span', { class: 'ind-ic ' + familia }, h('span', { class: 'mat', 'aria-hidden': 'true' }, icone)), rotulo),
      h('div', { class: 'ind-v' }, valor),
      detalhe ? h('div', { class: 'ind-d' }, detalhe) : null);
  }
  function cardLista(titulo, itens, vazio) {
    return h('div', { class: 'card' },
      h('div', { class: 'card-hd' }, h('h2', { class: 'card-title' }, titulo)),
      h('div', { class: 'card-bd' }, itens.length ? h('ul', { class: 'lista-simples' }, itens) : h('p', { class: 'txt-2' }, vazio || 'Nada por aqui.')));
  }
  function itemAgenda(i) {
    var d = D.soData(i.inicio), hora = D.soHora(i.inicio);
    return h('li', { class: 'ag-item' },
      h('span', { class: 'ag-quando mono' }, D.fmtDiaSemanaCurto(d) + ' ' + D.fmtCurta(d) + (hora && hora !== '23:59' && hora !== '00:00' ? ' ' + hora : '')),
      h('span', { class: 'cti sm ' + (i.tipo === 'entrega' || i.tipo === 'prova' ? 'c-pedag' : 'c-com') }, h('span', { class: 'mat', 'aria-hidden': 'true' }, i.tipo === 'entrega' ? 'assignment' : (i.tipo === 'prova' ? 'grading' : (i.tipo === 'reuniao' || i.tipo === 'atendimento' ? 'handshake' : 'event')))),
      h('span', { class: 'ag-titulo' }, i.titulo));
  }

  /* resumo de dados por rota inicial (um por perfil) */
  var resumos = {
    '/secretaria': function () {
      var t = BFCO.q.totaisRede();
      return [h('div', { class: 'ind-band' },
        stat('school', 'c-rede', 'Escolas', T.numero(t.escolas)),
        stat('person', 'c-aluno', 'Estudantes', T.numero(t.estudantes), 'matrícula ativa'),
        stat('class', 'c-rede', 'Turmas', T.numero(t.turmas)),
        stat('badge', 'c-equipe', 'Professores', T.numero(t.professores)),
        stat('family_restroom', 'c-aluno', 'Contas de responsáveis', T.numero(t.contasVinculadas), T.numero(t.contasAcessaram) + ' acessaram (' + T.percentual(t.adesaoPct) + ')'),
        stat('fact_check', 'c-pedag', 'Frequência da rede', T.percentual(t.frequenciaPonderada), 'ponderada, calculada')),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios)];
    },
    '/gestao': function () {
      var i = BFCO.q.indicadoresEscola(BFCO.store.get('escolaId'));
      if (!i) { return []; }
      return [h('div', { class: 'ind-band' },
        stat('person', 'c-aluno', 'Alunos', T.numero(i.estudantes), 'capacidade ' + T.numero(i.capacidade)),
        stat('class', 'c-rede', 'Turmas', T.numero(i.turmas), i.turnos + ' turnos'),
        stat('fact_check', 'c-pedag', 'Frequência do período', T.percentual(i.frequencia_periodo)),
        stat('badge', 'c-equipe', 'Professores', T.numero(i.professores)),
        stat('menu_book', 'c-pedag', 'Diários pendentes hoje', i.pendencias.diarios !== undefined ? T.numero(i.pendencias.diarios) : '—', i.escola.id === 'hz' ? 'calculado das aulas' : 'indicador agregado'),
        stat('description', 'c-equipe', 'Documentos pendentes', T.numero(i.pendencias.documentos || 0))),
        h('p', { class: 'legenda' }, i.escola.nome + ' · ' + T.avisos.dadosFicticios)];
    },
    '/professor': function () {
      var turmaId = BFCO.store.get('turmaId'), d = BFCO.q.diarioDoDia(turmaId, D.HOJE);
      var aulas = d.aulas.map(function (a) {
        var hor = BFCO.db.um('horarios', { turma_id: turmaId, dia_semana: D.diaSemana(D.HOJE), ordem: a.ordem });
        return h('li', { class: 'ag-item' }, h('span', { class: 'ag-quando mono' }, hor ? hor.inicio + '–' + hor.fim : a.ordem + 'ª'), h('span', { class: 'cti sm c-pedag' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'menu_book')), h('span', { class: 'ag-titulo' }, a.disciplina.nome), situacao('diario', a.diario_situacao, true));
      });
      return [h('div', { class: 'grade-2' },
        cardLista('Aulas de hoje · ' + d.turma.nome + ' (' + D.fmtExtensa(D.HOJE) + ')', aulas, 'Sem aulas hoje.'),
        cardLista('Chamada de hoje', [h('li', null, d.pendente ? 'Chamada ainda não salva: ' + d.chamada.length + ' estudantes sugeridos como presentes.' : 'Diário salvo.'), h('li', null, 'Turmas: ' + BFCO.q.turmasDoProfessor('prof-01').map(function (t) { return t.nome; }).join(' · '))]))];
    },
    '/familia': function () {
      var estId = BFCO.store.get('estudanteFamiliaId'), est = BFCO.q.estudante(estId), tb = BFCO.q.turmaDoEstudante(estId), t = tb ? BFCO.q.turma(tb.id) : null;
      var ag = BFCO.q.agendaFamilia('resp-001', estId, D.HOJE, D.somarDias(D.HOJE, 14)).slice(0, 6).map(itemAgenda);
      var fr = BFCO.q.frequenciaEstudante(estId);
      return [h('div', { class: 'grade-2' },
        cardLista('Próximos compromissos · ' + (est ? est.nome : '') + (t ? ' · ' + t.nome + ' · ' + t.escola.nome_curto : ''), ag, 'Sem compromissos nos próximos 14 dias.'),
        cardLista('Frequência no ' + (fr.periodo ? fr.periodo.nome : 'período'), [h('li', null, fr.semRegistros ? 'Sem registros de frequência nesta demonstração para este estudante.' : T.percentual(fr.pct) + ' de presença em ' + fr.total + ' aulas registradas · ' + fr.ausencias + ' aulas com ausência · ' + fr.justificadas + ' com ausência justificada')]))];
    },
    '/estudante': function () {
      var estId = BFCO.store.get('personaEstudante'), est = BFCO.q.estudante(estId);
      var atvs = BFCO.q.atividadesEstudante(estId).filter(function (a) { return a.prazo >= D.HOJE; }).slice(0, 5).map(function (a) {
        return h('li', { class: 'ag-item' }, h('span', { class: 'ag-quando mono' }, D.relativo(a.prazo)), h('span', { class: 'cti sm c-pedag' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'assignment')), h('span', { class: 'ag-titulo' }, a.titulo + ' · ' + a.disciplina.nome), situacao('entrega', a.situacaoEntrega, true));
      });
      var mats = BFCO.q.matriculasAcademy(estId).map(function (p) {
        return h('li', { class: 'ag-item' }, h('span', { class: 'cti sm c-pedag' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'auto_stories')), h('span', { class: 'ag-titulo' }, p.curso.titulo), h('span', { class: 'trk-l' }, h('b', null, p.pct + '%')));
      });
      return [h('div', { class: 'grade-2' },
        cardLista('Próximas atividades · ' + (est ? est.nome : ''), atvs, 'Nenhuma atividade curricular registrada para esta turma na demonstração.'),
        cardLista('Minha trilha Academy (formação complementar)', mats, 'Nenhum curso iniciado.'))];
    },
    '/academy': function () {
      var estId = BFCO.store.get('personaEstudante'), linha = BFCO.q.linhaAcademyDoEstudante(estId);
      var mats = BFCO.q.matriculasAcademy(estId).map(function (p) {
        var seg = [];
        for (var i = 0; i < p.total; i++) { seg.push(h('span', { class: 'trk-b' + (i < p.concluidas ? ' on' : '') })); }
        return h('li', { class: 'ag-item' }, h('span', { class: 'cti sm c-pedag' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'auto_stories')), h('span', { class: 'ag-titulo' }, p.curso.titulo), h('span', { class: 'trk trk-compacto', role: 'img', 'aria-label': p.concluidas + ' de ' + p.total + ' etapas' }, seg), h('span', { class: 'trk-l' }, h('b', null, p.pct + '%')), situacao('academyMatricula', p.situacao, true));
      });
      return [h('div', { class: 'callout info' }, h('span', { class: 'mat', 'aria-hidden': 'true' }, 'info'), h('div', null, h('span', { class: 'callout-k' }, T.avisos.formacao), h('p', null, T.avisos.academySeparada))),
        cardLista('Cursos em andamento · linha ' + (linha ? linha.nome : '—') + ' · ' + T.avisos.catalogo, mats, 'Nenhum curso iniciado.')];
    }
  };

  function provisoria(def) {
    return {
      titulo: function () { return def.titulo || 'Tela'; },
      tabelas: ['*'],
      render: function (ctx) {
        var resumo = resumos[def.p] ? resumos[def.p]() : [];
        var info = def.perfil ? T.perfis[def.perfil] : null;
        return h('section', { class: 'view view-prov' },
          h('div', { class: 'view-hd' },
            h('div', null,
              info ? h('span', { class: 'sum-eyebrow' }, (def.area === 'academy' ? 'BF&CO. Academy · ' : '') + info.nome + (BFCO.q.usuarioDemoAtual() ? ' · ' + BFCO.q.usuarioDemoAtual().rotulo : '')) : null,
              h('h1', { class: 'view-titulo', tabindex: '-1' }, def.titulo)),
            selo()),
          h('div', { class: 'hint-card' },
            h('span', { class: 'mat', 'aria-hidden': 'true' }, 'schedule'),
            h('h2', { class: 'hint-title' }, T.avisos.emConstrucao),
            h('p', null, 'Esta tela chega na etapa ' + (def.etapa || 'seguinte') + ' do plano. Dados, estado, navegação e controles da demonstração já funcionam; o resumo abaixo lê as mesmas tabelas que a tela definitiva vai usar.'),
            Object.keys(ctx.params).length ? h('p', { class: 'mono small' }, 'Parâmetros: ' + JSON.stringify(ctx.params)) : null),
          resumo.length ? h('div', { class: 'stack' }, resumo) : null);
      }
    };
  }

  BFCO.views.comum.provisoria = provisoria;
  BFCO.views.comum._bits = { selo: selo, situacao: situacao, stat: stat, cardLista: cardLista, itemAgenda: itemAgenda };
})(window.BFCO);
