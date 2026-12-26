/* js/views/gestao/inclusao.js — G17 "Inclusão" (#/gestao/inclusao; PLANO §3.10, §6 E11b; CTX §22.3, §22.5):
   área de acesso restrito da unidade: estudantes com plano de apoio e a situação do PEI, agenda do AEE e equipe de apoio.
   Só existe onde há registro nominal (E. M. Horizonte); nas demais unidades a tela mostra os agregados da própria unidade.
   A plataforma registra o apoio, a meta e a evolução, nunca o motivo. "Abrir plano" leva à rota-janela G18.
   Nenhum .btn-primary: a escrita acontece dentro do plano (G18). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db;
  var P = BFCO.views.comum.partes, O = BFCO.views.comum.oper, G = BFCO.views.gestao.comum, I = BFCO.views.comum.inclusao;
  var ABAS = ['planos', 'aee', 'equipe'];
  var SITUACOES = ['vigente', 'em_elaboracao', 'em_revisao'];

  function abaPlanos(peis, local) {
    function filtrar() { return peis.filter(function (p) { return (local.situacao === 'todas' || p.situacao === local.situacao) && (!local.busca || ui.filtros.casa(p.estudante.nome + ' ' + (p.turma ? p.turma.nome : ''), local.busca)); }); }
    function resumo(l) { return G.plural(l.length, 'plano', 'planos') + (l.length !== peis.length ? ' no filtro' : ''); }
    var tabela = ui.tabela({ caption: 'Estudantes com plano de apoio', estado: local.tab, porPagina: 12, selo: true, unidade: 'planos', linhas: filtrar(), idLinha: function (p) { return p.id; },
      vazio: { icone: 'diversity_3', titulo: 'Nenhum plano neste filtro', texto: 'Troque a situação ou limpe a busca.' },
      colunas: [
        { chave: 'estudante', rotulo: 'Estudante', valor: function (p) { return p.estudante.nome; }, render: function (p) { return G.pessoaEstudante(p.estudante); } },
        { chave: 'turma', rotulo: 'Turma', valor: function (p) { return p.turma ? p.turma.nome : ''; }, render: function (p) { return p.turma ? p.turma.nome : '—'; } },
        { chave: 'situacao', rotulo: 'PEI', valor: function (p) { return p.situacao; }, render: function (p) { return ui.selo('pei', p.situacao, { sm: true }); } },
        { chave: 'metas', rotulo: 'Metas', ordenavel: false, render: function (p) { return p.detalhado ? h('span', { class: 'mono' }, p.metas.length + ' · ' + p.registros + ' registros') : h('span', { class: 'td-sec' }, 'Não detalhado na demonstração'); } },
        { chave: 'revisao', rotulo: 'Próxima revisão', valor: function (p) { return p.revisao_em || ''; }, render: function (p) { return p.revisao_em ? h('span', { class: 'mono' }, D.fmtCurta(p.revisao_em)) : h('span', { class: 'td-sec' }, 'A definir'); } },
        { chave: 'familia', rotulo: 'Família', ordenavel: false, render: function (p) { return p.familia_participou ? ui.pill('Participou', { sm: true, tom: 'ok', icone: 'check_circle' }) : ui.pill('Reunião a agendar', { sm: true, tom: 'warn', icone: 'pending' }); } },
        { chave: 'acoes', rotulo: 'Ações', sr: true, classeTd: 'td-acoes', render: function (p) { return h('a', { class: 'btn-secondary btn-sm', id: 'pei-abrir-' + p.id, href: '#/gestao/inclusao/pei/' + p.id, 'aria-label': 'Abrir plano de apoio de ' + p.estudante.nome }, ui.icone('open_in_new'), 'Abrir plano'); } }
      ] });
    function aplicar() { var l = filtrar(); tabela.atualizar(l); filtros.resumo(resumo(l)); }
    var filtros = ui.filtros({ busca: { valor: local.busca, placeholder: 'Buscar estudante ou turma', rotulo: 'Buscar plano por estudante ou turma', aoMudar: function (v) { local.busca = v; aplicar(); } },
      chips: [{ chave: 'todas', rotulo: 'Todos', contagem: peis.length }].concat(SITUACOES.map(function (s) { var st = T.situacao('pei', s); return { chave: s, rotulo: st.rotulo, icone: st.icone, contagem: peis.filter(function (p) { return p.situacao === s; }).length }; }).filter(function (c) { return c.contagem; })),
      ativo: local.situacao, rotuloChips: 'Filtrar por situação do PEI', aoEscolher: function (c) { local.situacao = c; aplicar(); }, resumo: resumo(filtrar()) });
    return h('div', { class: 'stack' }, filtros.el, tabela.el);
  }

  function abaAee(agenda, local) {
    if (!agenda.length) { return P.vazio({ icone: 'event_busy', titulo: 'Sem atendimentos cadastrados' }); }
    return ui.tabela({ caption: 'Agenda semanal do AEE', estado: local.tabAee, porPagina: 20, unidade: 'atendimentos', linhas: agenda, idLinha: function (a) { return a.id; },
      colunas: [
        { chave: 'dia', rotulo: 'Dia', valor: function (a) { return a.dia_semana + a.inicio; }, render: function (a) { return T.rotulo('diaSemana', a.dia_semana); } },
        { chave: 'hora', rotulo: 'Horário', ordenavel: false, render: function (a) { return h('span', { class: 'mono' }, a.inicio + ' às ' + a.fim); } },
        { chave: 'estudante', rotulo: 'Estudante', valor: function (a) { return a.estudante.nome; }, render: function (a) { return G.pessoaEstudante(a.estudante); } },
        { chave: 'turma', rotulo: 'Turma', valor: function (a) { return a.turma ? a.turma.nome : ''; }, render: function (a) { return a.turma ? h('span', null, a.turma.nome, h('span', { class: 'td-sec' }, ' · ' + T.rotulo('turno', a.turma.turno).toLowerCase())) : '—'; } },
        { chave: 'prof', rotulo: 'Com', ordenavel: false, render: function (a) { return a.profissional ? a.profissional.nome : '—'; } },
        { chave: 'sala', rotulo: 'Local', ordenavel: false, render: function (a) { return a.sala ? a.sala.nome : '—'; } }
      ] }).el;
  }

  function abaEquipe(escolaId, agenda) {
    var equipe = q.equipeDaEscola(escolaId).filter(function (p) { return p.funcaoLotacao === 'professor_aee' || p.funcaoLotacao === 'apoio_escolar'; });
    var salas = db.select('salas', { escola_id: escolaId, tipo: 'recursos' });
    return h('div', { class: 'stack' },
      equipe.length ? h('ul', { class: 'env-lista', 'aria-label': 'Profissionais de apoio da unidade' }, equipe.map(function (p) {
        var n = agenda.filter(function (a) { return a.profissional_id === p.id; }).length;
        return h('li', { class: 'env-item' }, ui.avatar(ui.iniciais(p.nome), { tam: 'md' }),
          h('div', { class: 'env-corpo' }, h('span', { class: 'env-titulo' }, p.nome),
            h('span', { class: 'env-meta' }, T.rotulo('funcao', p.funcaoLotacao) + ' · ' + p.carga_horaria + ' h/sem · ' + T.rotulo('vinculo', p.vinculo)),
            h('span', { class: 'small txt-2' }, p.funcaoLotacao === 'professor_aee' ? G.plural(n, 'atendimento por semana', 'atendimentos por semana') + ' no contraturno' : 'Acompanha estudantes em sala, no recreio e nos deslocamentos')),
          h('span', { class: 'env-selos' }, ui.pill(T.rotulo('funcao', p.funcaoLotacao), { sm: true, icone: p.funcaoLotacao === 'professor_aee' ? 'diversity_3' : 'support' })));
      })) : P.vazio({ icone: 'badge', titulo: 'Nenhum profissional de apoio lotado' }),
      salas.length ? P.dl(salas.map(function (s) { return [s.nome, 'Capacidade para ' + s.capacidade + ' estudantes por atendimento']; })) : null,
      h('p', { class: 'small txt-3' }, 'A equipe completa da unidade está em Equipe.'));
  }

  BFCO.views.gestao.inclusao = {
    titulo: function () { return 'Inclusão'; },
    tabelas: ['peis', 'pei_metas', 'pei_registros', 'atendimentos_aee', 'apoios_estudante', 'lotacoes', 'indicadores_inclusao_escola'],
    render: function (ctx) {
      var local = ctx.local, escola = G.escolaAtual(ctx), nominal = G.temNominal(escola.id);
      var cabecalho = P.cabecalho({ eyebrow: G.eyebrow(ctx), titulo: 'Inclusão', sub: 'Estudantes com plano de apoio, situação do PEI, agenda do AEE e equipe de apoio da unidade.' });
      if (!nominal) {
        var ag = db.um('indicadores_inclusao_escola', { escola_id: escola.id });
        return h('section', { class: 'view view-gestao-inclusao' }, cabecalho,
          ag ? O.faixa([
            G.stat('diversity_3', 'c-aluno', 'Com plano de apoio', T.numero(ag.estudantes_plano_apoio), 'indicador agregado da unidade'),
            G.stat('school', 'c-pedag', 'Em AEE', T.numero(ag.estudantes_aee), 'no contraturno'),
            G.stat('meeting_room', 'c-rede', 'Salas de recursos', T.numero(ag.salas_recursos), ag.salas_recursos ? 'na unidade' : 'a unidade não tem sala', { warn: !ag.salas_recursos }),
            G.stat('support', 'c-equipe', 'Profissionais de apoio', T.numero(ag.profissionais_apoio), 'lotados na unidade')
          ]) : null,
          G.hintNominal({ complemento: 'e não lista planos de apoio nem a agenda do AEE' }),
          h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
      }
      if (ctx.query.aba && ABAS.indexOf(ctx.query.aba) >= 0 && local.queryAba !== ctx.query.aba) { local.aba = ctx.query.aba; local.queryAba = ctx.query.aba; }
      local.aba = local.aba || 'planos'; local.situacao = local.situacao || 'todas'; local.busca = local.busca || ''; local.tab = local.tab || {}; local.tabAee = local.tabAee || {};
      var peis = q.peisDaEscola(escola.id), agenda = q.agendaAee(escola.id), r = q.inclusaoEscola(escola.id);
      var abas = ui.abas({ id: 'ges-inc', rotulo: 'Seções da inclusão', ativa: local.aba, aoTrocar: function (c) { local.aba = c; },
        abas: [{ chave: 'planos', rotulo: 'Planos de apoio', icone: 'diversity_3', contagem: peis.length }, { chave: 'aee', rotulo: 'Agenda do AEE', icone: 'event', contagem: agenda.length }, { chave: 'equipe', rotulo: 'Equipe de apoio', icone: 'support' }],
        conteudo: function (c) { return c === 'aee' ? abaAee(agenda, local) : (c === 'equipe' ? abaEquipe(escola.id, agenda) : abaPlanos(peis, local)); } });
      return h('section', { class: 'view view-gestao-inclusao' }, cabecalho,
        I.calloutRestrito('Só a direção, a coordenação e a equipe de apoio veem esta área. Aqui ficam o apoio, as metas e a evolução de cada estudante. O motivo do apoio não é registrado na plataforma.'),
        O.faixa([
          G.stat('diversity_3', 'c-aluno', 'Com plano de apoio', T.numero(r.comPlano), 'estudantes da unidade'),
          G.stat('check_circle', 'c-pedag', 'PEIs vigentes', T.numero(r.vigentes), 'com metas em acompanhamento'),
          G.stat('edit_note', 'c-pedag', 'PEIs em elaboração', T.numero(r.emElaboracao), 'reunião com a família a agendar', { warn: r.emElaboracao > 0 }),
          G.stat('school', 'c-equipe', 'Em AEE', T.numero(r.emAee), 'no contraturno, na sala de recursos')
        ]),
        abas.el,
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios + ' · na demonstração, só o plano da Estudante 02 tem metas detalhadas'));
    },
    acoes: { usarHorizonte: G.usarHorizonte }
  };
})(window.BFCO);
