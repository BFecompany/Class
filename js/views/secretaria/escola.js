/* js/views/secretaria/escola.js — S3 Detalhe da unidade (#/secretaria/escolas/:id, janela de 720px; PLANO §3.3, §6 E5;
   CTX §5.2, §5.3): identificação, faixa de indicadores (os mesmos de BFCO.q.indicadoresEscola que a Gestão vê), capacidade ×
   ocupação, frequência mensal em linha (escala de navy, role="img"), estudantes por etapa e turno, contas de responsáveis,
   pendências agregadas, planos de ação da unidade e sinais para análise. O único .btn-primary da vista é "Abrir visão da
   escola" → #/gestao?escola=:id (o roteador troca a unidade em uso e o perfil). Nenhum dado individual. */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, P = BFCO.views.comum.partes, S = BFCO.views.secretaria.comum, db = BFCO.db;

  function secao(titulo, corpo, sub) {
    return h('section', { class: 'det-sec' }, h('h3', { class: 'det-h' }, titulo), sub ? h('p', { class: 'det-sub-txt' }, sub) : null, corpo);
  }

  BFCO.views.secretaria.escola = {
    titulo: function (ctx) { var e = q.escola(ctx.params.id); return e ? e.nome : 'Unidade'; },
    tabelas: ['indicadores_escola', 'pendencias_escola', 'aulas', 'planos_acao', 'planos_acao_etapas', 'contas_responsaveis'],
    render: function (ctx) {
      var e = q.escola(ctx.params.id), ind = e ? q.indicadoresEscola(e.id) : null;
      if (!e || !ind) { return P.vazio({ icone: 'school', titulo: 'Unidade não encontrada', texto: 'Esta unidade não existe na demonstração.', acao: { rotulo: 'Ver as escolas', href: '#/secretaria/escolas' } }); }
      var periodo = D.periodoAtual(), mensais = q.indicadoresMensais(e.id), epe = q.estudantesPorEtapaAgrupado(e.id), planos = q.planosAcao(e.id), direcao = e.responsavel_id ? db.get('profissionais', e.responsavel_id) : null;
      var pend = ind.pendencias || {}, totalPend = Object.keys(pend).reduce(function (s, k) { return s + (pend[k] || 0); }, 0);
      var sl = q.salasDaEscola(e.id), salasTxt = T.numero(sl.total) + ' salas e espaços' + (sl.completo ? ' (' + T.numero(sl.aula) + ' salas de aula)' : '');
      var etapasNomes = e.etapas.map(function (id) { var et = db.get('etapas', id); return et ? et.nome : id; });

      var linha = mensais.length ? ui.graficos.linha({
        dados: mensais.map(function (m) { return { rotulo: D.fmtMesCurto(m.mes), valor: m.frequencia }; }),
        formato: function (v) { return T.percentual(v); }, min: 80, max: 100, unidade: '%', titulo: 'Frequência mensal · ' + e.nome_curto,
        rotulo: 'Frequência mensal de ' + e.nome_curto + ', de ' + D.fmtMes(mensais[0].mes) + ' a ' + D.fmtMes(mensais[mensais.length - 1].mes) + ': ' + mensais.map(function (m) { return D.fmtMesCurto(m.mes) + ' ' + T.percentual(m.frequencia); }).join('; ') + '. Eixo de 80% a 100%.',
        nota: 'Eixo de 80% a 100%. Mínimo de referência da rede: 75% (a validar).'
      }) : P.vazio({ icone: 'show_chart', titulo: 'Sem série mensal' });
      var etapasDados = epe.porEtapa.map(function (r) { return { rotulo: r.etapa.nome.replace('Ensino Fundamental · ', 'EF '), valor: r.estudantes }; }).sort(function (a, b) { return b.valor - a.valor; });
      var turnosDados = epe.porTurno.map(function (r) { return { rotulo: T.rotulo('turno', r.turno), valor: r.estudantes }; }).sort(function (a, b) { return b.valor - a.valor; });
      // Legenda honesta: diz de onde vem cada número (q.origemPendencias), sem chamar de "informado" o que é calculado
      var origem = q.origemPendencias(e.id), ORDEM_PEND = ['documentos', 'justificativas', 'diarios', 'solicitacoes'], NOME_PEND = { documentos: 'documentos', justificativas: 'justificativas', diarios: 'diários pendentes', solicitacoes: 'solicitações' };
      function nomesPend(tipo) { return ORDEM_PEND.filter(function (k) { return pend[k] !== undefined && origem[k] === tipo; }).map(function (k) { return NOME_PEND[k]; }); }
      function lista(nomes) { return nomes.length > 1 ? nomes.slice(0, -1).join(', ') + ' e ' + nomes[nomes.length - 1] : nomes[0]; }
      var legendaPend = null;
      if (totalPend && !origem.registros) { legendaPend = S.plural(totalPend, 'pendência informada pela unidade', 'pendências informadas pela unidade'); }
      else if (totalPend) {
        var deReg = nomesPend('registros'), deAulas = nomesPend('aulas'), deUnid = nomesPend('unidade'), partes = [];
        if (deReg.length) { partes.push(lista(deReg) + ' calculados dos pedidos registrados' + (origem.registros === 'amostra' ? ' na amostra nominal da unidade' : '')); }
        if (deAulas.length) { partes.push(lista(deAulas) + ' calculados das aulas de hoje'); }
        if (deUnid.length) { partes.push(lista(deUnid) + (deUnid.length > 1 || deUnid[0] !== 'solicitações' ? ' informados pela unidade' : ' informadas pela unidade')); }
        legendaPend = partes.join(' · '); legendaPend = legendaPend.charAt(0).toUpperCase() + legendaPend.slice(1);
      }
      var pendItens = ['diarios', 'documentos', 'justificativas', 'solicitacoes'].filter(function (k) { return pend[k]; }).map(function (k) {
        return ui.pill(T.rotulo('tipoPendencia', k) + ': ' + T.numero(pend[k]), { sm: true, icone: { diarios: 'menu_book', documentos: 'description', justificativas: 'fact_check', solicitacoes: 'handshake' }[k] });
      });

      return h('div', { class: 'det det-escola' },
        h('div', { class: 'det-topo' }, ui.cti('school', 'c-rede', { tam: 'big' }),
          h('div', { style: { minWidth: '0', flex: '1 1 auto' } },
            h('div', { class: 'row', style: { gap: '6px' } }, ui.pill(T.rotulo('zona', e.zona), { sm: true, icone: 'school' }), ui.pill(T.listaTurnos(e.turnos), { sm: true, icone: 'schedule' }), ui.selo('escola', e.situacao, { sm: true }), ui.seloDemo({ sm: true })),
            h('p', { class: 'det-sub' }, etapasNomes.join(' · ')),
            h('p', { class: 'small txt-3' }, 'Direção: ' + (direcao ? direcao.nome : '—') + ' · ' + salasTxt + ' · capacidade de ' + T.numero(e.capacidade) + ' estudantes'))),
        h('div', { class: 'det-acoes' },
          S.btnVisaoEscola(e, { primaria: true }),
          h('a', { class: 'btn-secondary', href: '#/secretaria/indicadores?unidade=' + e.id }, ui.icone('bar_chart'), 'Indicadores desta unidade')),
        S.faixa([
          S.stat('person', 'c-aluno', 'Estudantes', T.numero(ind.estudantes), 'Ocupação de ' + T.percentual(ind.ocupacaoPct) + ' de ' + T.numero(ind.capacidade) + ' vagas'),
          S.stat('class', 'c-rede', 'Turmas', T.numero(ind.turmas), ind.turnos + ' ' + T.plural(ind.turnos, 'turno', 'turnos')),
          S.stat('fact_check', 'c-pedag', 'Frequência no período', T.percentual(ind.frequencia_periodo), periodo ? periodo.nome : ''),
          S.stat('badge', 'c-equipe', 'Professores', T.numero(ind.professores), 'Lotados na unidade')
        ]),
        secao('Capacidade × ocupação', ui.proporcao({ valor: ind.estudantes, total: ind.capacidade, lg: true, rotulo: 'Estudantes matriculados sobre a capacidade', texto: T.numero(ind.estudantes) + ' de ' + T.numero(ind.capacidade) + ' vagas · ' + T.percentual(ind.ocupacaoPct) + ' · ' + T.numero(ind.capacidade - ind.estudantes) + ' livres' })),
        secao('Frequência mensal', linha),
        secao('Estudantes por etapa e turno', h('div', { class: 'grade-2 det-grade' },
          etapasDados.length ? ui.graficos.barrasH({ dados: etapasDados, formato: T.numero, titulo: 'Por etapa', rotulo: 'Estudantes por etapa em ' + e.nome_curto + ': ' + etapasDados.map(function (d) { return d.rotulo + ' ' + T.numero(d.valor); }).join('; ') + '.' }) : null,
          turnosDados.length ? ui.graficos.barrasH({ dados: turnosDados, formato: T.numero, titulo: 'Por turno', rotulo: 'Estudantes por turno em ' + e.nome_curto + ': ' + turnosDados.map(function (d) { return d.rotulo + ' ' + T.numero(d.valor); }).join('; ') + '.' }) : null),
          'Agregado por etapa e turno · total de ' + T.numero(epe.total) + ' estudantes'),
        secao('Famílias conectadas', ind.contas ? ui.proporcao({ valor: ind.contas.acessaram_periodo, total: ind.contas.vinculadas, lg: true, rotulo: 'Contas de responsáveis que acessaram no período', texto: T.numero(ind.contas.acessaram_periodo) + ' de ' + T.numero(ind.contas.vinculadas) + ' contas vinculadas · ' + T.percentual(ind.contas.vinculadas ? 100 * ind.contas.acessaram_periodo / ind.contas.vinculadas : 0) }) : P.vazio({ icone: 'family_restroom', titulo: 'Sem contas registradas' }), 'Contas vinculadas e contas que acessaram são contagens distintas; não somam pessoas únicas.'),
        secao('Pendências administrativas', pendItens.length ? h('div', { class: 'row', style: { gap: '6px' } }, pendItens) : P.vazio({ icone: 'check_circle', titulo: 'Sem pendências agregadas' }), legendaPend),
        secao('Planos de ação da unidade', planos.length ? h('div', { class: 'lista-simples' }, planos.map(function (p) { return S.item('flag', 'c-rede', p.titulo, p.motivo + ' · prazo ' + D.fmtCurta(p.prazo) + ' · ' + p.feitas + ' de ' + p.etapas.length + ' etapas', null, ui.selo('plano', p.situacao, { sm: true })); })) : P.vazio({ icone: 'flag', titulo: 'Nenhum plano específico desta unidade', texto: 'Planos de escopo de rede aparecem na Visão geral.' })),
        secao('Sinais para análise', S.listaSinais(e.id, { semLink: true })),
        P.dl([['Nome completo', e.nome], ['Etapas de atendimento', etapasNomes.join(', ')], ['Turnos', T.listaTurnos(e.turnos)], ['Salas e espaços', salasTxt], ['Capacidade', T.numero(e.capacidade) + ' estudantes'], ['Zona', T.rotulo('zona', e.zona)], ['Direção', direcao ? direcao.nome : '—'], ['Situação', T.situacao('escola', e.situacao).rotulo]]),
        h('p', { class: 'legenda' }, T.avisos.dadosFicticios));
    }
  };
})(window.BFCO);
