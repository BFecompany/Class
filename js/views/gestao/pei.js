/* js/views/gestao/pei.js — G18 plano de apoio de um estudante (#/gestao/inclusao/pei/:id; rota-janela 880;
   PLANO §3.10, §6 E11b; CTX §22.3): apoios do dia a dia, AEE, metas com evolução, adaptações já feitas, participação da
   família, próxima revisão e o diário casa–escola. "Registrar evolução" e "Novo registro" abrem a janela de formulário
   por cima e gravam nas mesmas tabelas que o Professor (P9) e a Família (F15, F16) leem. Só a equipe autorizada chega
   aqui; o texto nunca diz por que o estudante recebe apoio. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db;
  var P = BFCO.views.comum.partes, G = BFCO.views.gestao.comum, I = BFCO.views.comum.inclusao;

  function secao(titulo, sub, corpo) {
    return h('section', { class: 'det-sec' }, h('h3', { class: 'det-h' }, titulo), sub ? h('p', { class: 'det-sub-txt' }, sub) : null, corpo);
  }
  function plano(ctx) {
    var p = q.pei(ctx.params.id), escola = G.escolaAtual(ctx);
    return p && p.turma && p.turma.escola_id === escola.id && G.temNominal(escola.id) ? p : null;
  }
  function refDe(ad) {
    var ref = db.get(ad.ref_tabela, ad.ref_id), disc = ref ? db.get('disciplinas', ref.disciplina_id) : null;
    return ref ? { titulo: ref.titulo, tipo: ad.ref_tabela === 'atividades' ? 'Atividade' : 'Avaliação', disciplina: disc ? disc.nome : '', quando: ad.ref_tabela === 'atividades' ? ref.prazo : ref.data } : null;
  }

  BFCO.views.gestao.pei = {
    titulo: function (ctx) { var p = plano(ctx); return p ? 'Plano de apoio · ' + p.estudante.nome : 'Plano de apoio (PEI)'; },
    tabelas: ['peis', 'pei_metas', 'pei_registros', 'apoios_estudante', 'atendimentos_aee', 'adaptacoes', 'diario_casa_escola'],
    render: function (ctx) {
      var p = plano(ctx);
      if (!p) { return P.vazio({ icone: 'search_off', titulo: 'Plano não encontrado', texto: 'Ele não pertence à unidade em uso ou foi removido ao reiniciar a demonstração.', acao: { rotulo: 'Voltar para Inclusão', href: '#/gestao/inclusao' } }); }
      var ud = q.usuarioDemoAtual(), autorId = ud ? ud.ref_id : null;
      var est = p.estudante, sala = p.atendimentos[0] ? p.atendimentos[0].sala : null;
      var adaptacoes = db.select('adaptacoes', { estudante_id: est.id }).map(function (ad) { return { ad: ad, ref: refDe(ad) }; }).filter(function (x) { return x.ref; });
      var diario = q.diarioCasaEscola(est.id);

      return h('div', { class: 'det det-pei' },
        h('div', { class: 'det-topo' }, ui.cti('diversity_3', 'c-aluno', { tam: 'big' }),
          h('div', { style: { minWidth: '0' } },
            h('div', { class: 'row', style: { gap: '6px' } }, ui.selo('pei', p.situacao, { sm: true }), p.turma ? ui.pill(p.turma.nome, { sm: true, icone: 'class' }) : null, p.periodo ? ui.pill(p.periodo.nome, { sm: true, icone: 'date_range' }) : null, ui.pill(T.avisos.registroRestrito, { sm: true, icone: 'lock' })),
            h('p', { class: 'det-sub' }, est.nome + ' · ' + (est.codigo_matricula || '')))),
        P.dl([
          ['Professor(a) de AEE', p.aee ? p.aee.nome : null],
          ['AEE', p.atendimentos.length ? I.aeeTexto(p.atendimentos) + (sala ? ' · ' + sala.nome : '') : 'Sem atendimento agendado'],
          ['Próxima revisão', p.revisao_em ? D.fmtExtensa(p.revisao_em) : 'A definir com a família'],
          ['Participação da família', p.familia_participou ? ui.pill('Participou da elaboração', { sm: true, tom: 'ok', icone: 'check_circle' }) : ui.pill('Reunião a agendar', { sm: true, tom: 'warn', icone: 'pending' })]
        ]),
        secao('O que ajuda no dia a dia', 'Orientações práticas para quem dá aula e acompanha o estudante.', I.apoiosLista(p.apoios, 'O que ajuda ' + est.nome)),
        secao('Metas e evolução', p.detalhado ? 'Cada registro aparece para a família no Plano de apoio.' : null,
          p.detalhado ? h('div', { class: 'meta-pei-lista' }, p.metas.map(function (m) {
            var id = 'pei-evo-' + m.id;
            return I.metaCartao(m, { acao: h('button', { type: 'button', class: 'btn-secondary btn-sm', id: id, 'aria-haspopup': 'dialog', 'aria-label': 'Registrar evolução em ' + T.rotulo('areaMeta', m.area), onclick: function (ev) { I.abrirEvolucao(ev.currentTarget, m, { autorId: autorId, idRefoco: id, estudante: est }); } }, ui.icone('trending_up'), 'Registrar evolução') });
          })) : G.callout(null, 'info', 'Não detalhado na demonstração', p.situacao === 'em_elaboracao' ? 'O plano está em elaboração: as metas serão combinadas com a família. Na demonstração, só o plano da Estudante 02 tem metas e registros.' : 'O plano está vigente. Na demonstração, só o plano da Estudante 02 tem metas e registros detalhados.')),
        secao('Adaptações em atividades e avaliações', null, adaptacoes.length ? h('ul', { class: 'env-lista', 'aria-label': 'Adaptações registradas' }, adaptacoes.map(function (x) {
          return h('li', { class: 'env-item' }, ui.cti('tune', 'c-pedag', { tam: 'sm' }),
            h('div', { class: 'env-corpo' }, h('span', { class: 'env-titulo' }, x.ref.titulo), h('span', { class: 'env-meta' }, [x.ref.tipo, x.ref.disciplina, x.ref.quando ? D.fmtCurta(x.ref.quando) : null].filter(Boolean).join(' · '))),
            h('span', { class: 'env-selos' }, I.tiposPills(x.ad.tipos)));
        })) : h('p', { class: 'small txt-3' }, 'Nenhuma adaptação registrada. Elas aparecem aqui quando um(a) professor(a) publica uma atividade com versão adaptada ou indica adaptação em uma avaliação.')),
        p.detalhado || diario.length ? secao('Diário casa–escola', 'Recados curtos dos dois lados. A turma não vê.', h('div', { class: 'stack' },
          h('div', { class: 'det-acoes' }, h('button', { type: 'button', class: 'btn-secondary btn-sm', id: 'pei-dce-novo', 'aria-haspopup': 'dialog', onclick: function (ev) { I.abrirDiario(ev.currentTarget, { estudante: est, autorTipo: 'escola', autorId: autorId, idRefoco: 'pei-dce-novo' }); } }, ui.icone('add'), 'Novo registro')),
          I.diarioLista(diario.slice(0, 4), { meuTipo: 'escola', rotulo: 'Últimos registros do diário casa–escola de ' + est.nome }),
          diario.length > 4 ? h('p', { class: 'small txt-3' }, 'Mostrando os 4 mais recentes de ' + diario.length + '.') : null)) : null,
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios + ' · a plataforma registra o apoio, nunca o motivo'));
    },
    acoes: {}
  };
})(window.BFCO);
