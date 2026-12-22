/* js/views/academy/comum.js — pedaços compartilhados pelas telas da BF&CO. Academy (E7; PLANO §3.8; CTX §2.2, §12).
   A Academy é área separada de formação complementar: nenhuma tela daqui lê nota, frequência ou disciplina oficial, e
   nenhuma escreve em tabela curricular (só academy_matriculas, academy_progresso, academy_certificados e notificacoes).
   contexto(ctx): quem está vendo. Estudante = a persona em uso, com cursos da própria linha. Família = só o
   acompanhamento do estudante selecionado (progresso e certificados), sem abrir curso nem aula.
   Toda tela usa cabecalho(): marca "BF&CO. Academy" no eyebrow e selo "Formação complementar" (CLAUDE.md regra 1). */
(function (BFCO) {
  'use strict';
  var h = BFCO.h, ui = BFCO.ui, T = BFCO.textos, D = BFCO.datas, q = BFCO.q, db = BFCO.db, P = BFCO.views.comum.partes;

  var ICONE_TIPO = { video_ilustrativo: 'smart_display', texto: 'article', exercicio: 'quiz', projeto: 'lightbulb' };

  function contexto(ctx) {
    var st = ctx.store, ud = q.usuarioDemoAtual(), familia = ctx.def.perfil === 'familia';
    var estId = familia ? st.get('estudanteFamiliaId') : (ud && ud.perfil === 'estudante' ? ud.ref_id : st.get('personaEstudante'));
    var est = q.estudante(estId), autorizado = true;
    if (familia) {
      var v = db.um('vinculos', { responsavel_id: ud ? ud.ref_id : 'resp-001', estudante_id: estId, autorizado: true });
      autorizado = !!(v && v.pode_ver_academy);
    }
    return {
      familia: familia, estId: estId, est: est, linha: q.linhaAcademyDoEstudante(estId), kids: P.eKids(estId), autorizado: autorizado,
      base: familia ? '#/familia/academy' : '#/academy', primeiroNome: est ? est.nome.split(' ')[0] : ''
    };
  }
  function seloFormacao() { return ui.pill(T.avisos.formacao, { tom: 'nv', icone: 'workspace_premium', sm: true, classe: 'acad-selo-view' }); }
  // Cabeçalho de toda tela da Academy: marca no eyebrow, h1 focável, selo "Formação complementar" e selo da demonstração
  function cabecalho(c, opts) {
    opts = opts || {};
    var eyebrow = [T.academy, c.familia ? 'Família · acompanhando ' + (c.est ? c.est.nome : '') : (c.est ? c.est.nome : ''), opts.contexto || (c.linha ? c.linha.nome : '')].filter(Boolean).join(' · ');
    return P.cabecalho({ eyebrow: eyebrow, titulo: opts.titulo, sub: opts.sub, direita: [].concat(opts.direita || [], seloFormacao()) });
  }
  function avisoSeparada() {
    return h('div', { class: 'callout info' }, ui.icone('info'), h('div', null, h('span', { class: 'callout-k' }, T.avisos.formacao), h('p', null, T.avisos.academySeparada)));
  }
  function rodapeLegenda() { return h('p', { class: 'legenda' }, T.avisos.catalogo + ' · ' + T.avisos.dadosFicticios); }
  function horas(curso) { return T.numero(curso.carga_horaria_ilustrativa) + ' h ilustrativas'; }
  function minutos(aula) { return (aula.duracao_min || 0) + ' min'; }
  function iconeTipo(tipo) { return ICONE_TIPO[tipo] || 'article'; }
  function hrefCurso(cursoId) { return '#/academy/curso/' + cursoId; }
  function hrefAula(cursoId, aulaId) { return '#/academy/curso/' + cursoId + '/aula/' + aulaId; }
  function hrefCertificado(c, certId) { return c.base + '/certificados/' + certId; }
  function matriculaDe(estId, cursoId) { return db.um('academy_matriculas', { estudante_id: estId, curso_id: cursoId }); }
  function progressoDe(estId, cursoId) { var m = matriculaDe(estId, cursoId); return m ? q.progressoCurso(m.id) : null; }
  // Curso em que falta menos para terminar vem primeiro: é o "Continuar aprendendo"
  function emAndamento(estId) {
    return q.matriculasAcademy(estId).filter(function (p) { return p && p.curso && p.total > 0 && !p.concluido; })
      .sort(function (a, b) { return b.pct - a.pct || (a.curso.titulo < b.curso.titulo ? -1 : 1); });
  }

  // Andamento do curso: barra de segmentos (uma por etapa) e o percentual escrito
  function progresso(p, opts) {
    opts = opts || {};
    return h('div', { class: 'acad-prog' + (opts.classe ? ' ' + opts.classe : '') },
      ui.trilho({ total: p.total, feitas: p.concluidas, unidade: 'etapas', rotulo: 'Etapas concluídas' }),
      h('span', { class: 'acad-pct', 'aria-label': p.pct + '% do curso concluído' }, p.pct + '%'));
  }
  function progressoPorModulo(p) {
    return h('ul', { class: 'acad-mods' }, p.porModulo.map(function (pm) {
      return h('li', { class: 'acad-mods-item' },
        h('span', { class: 'acad-mods-nome' }, 'Módulo ' + pm.modulo.ordem + ' · ' + pm.modulo.titulo),
        pm.total ? ui.trilho({ total: pm.total, feitas: pm.concluidas, unidade: 'etapas', rotulo: pm.modulo.titulo, compacto: true })
          : h('span', { class: 'small txt-3' }, 'sem etapas de amostra'));
    }));
  }

  // Card de curso do catálogo (link para o detalhe). Só a cor da família no quadrado de ícone (K5).
  function cardCurso(curso, c) {
    var p = progressoDe(c.estId, curso.id);
    return h('a', { class: 'card is-link acad-curso', href: hrefCurso(curso.id) },
      h('span', { class: 'acad-curso-hd' }, ui.cti('auto_stories', 'c-pedag'),
        h('span', { class: 'acad-curso-txt' }, h('span', { class: 'acad-curso-titulo' }, curso.titulo),
          h('span', { class: 'acad-curso-meta' }, [curso.tema, horas(curso), T.rotulo('nivelAcademy', curso.nivel)].join(' · ')))),
      h('span', { class: 'acad-curso-resumo' }, curso.resumo),
      h('span', { class: 'acad-curso-ft' },
        p ? ui.selo('academyMatricula', p.situacao, { sm: true }) : h('span', { class: 'acad-curso-acao' }, 'Ver curso', ui.icone('arrow_forward')),
        p && p.total ? ui.trilho({ total: p.total, feitas: p.concluidas, unidade: 'etapas', rotulo: 'Etapas concluídas', compacto: true }) : null));
  }

  // Card de matrícula (Minha formação e acompanhamento da Família). A Família não recebe link para aula.
  function cardMatricula(p, c) {
    var acoes = [];
    if (!c.familia) {
      if (p.concluido) { acoes.push(h('a', { class: 'btn-secondary btn-sm', href: hrefCurso(p.curso.id) }, ui.icone('replay'), 'Rever curso')); }
      else if (p.proxima) { acoes.push(h('a', { class: 'btn-secondary btn-sm', href: hrefAula(p.curso.id, p.proxima.id) }, ui.icone('play_arrow'), p.concluidas ? 'Continuar' : 'Começar')); }
    }
    if (p.certificado) { acoes.push(h('a', { class: 'lnk', href: hrefCertificado(c, p.certificado.id) }, ui.icone('workspace_premium'), 'Ver modelo de certificado')); }
    var situacao = p.concluido
      ? 'Concluído em ' + D.fmt(p.matricula.concluida_em || D.HOJE)
      : (p.proxima ? 'Próxima etapa: ' + p.proxima.titulo : 'Sem etapas de amostra nesta demonstração');
    return P.card(p.curso.titulo, h('div', { class: 'stack' },
      p.total ? progresso(p) : null,
      h('p', { class: 'small txt-2' }, situacao + ' · iniciado em ' + D.fmt(p.matricula.iniciada_em)),
      progressoPorModulo(p)),
      { icone: 'auto_stories', familia: 'c-pedag', sub: (p.linha ? p.linha.nome + ' · ' : '') + horas(p.curso), acoes: ui.selo('academyMatricula', p.situacao, { sm: true }), rodape: acoes.length ? acoes : null, classe: 'acad-mat' });
  }

  function naoEncontrado(c, titulo, texto) {
    return P.vazio({ icone: 'search_off', titulo: titulo, texto: texto, acao: { rotulo: c.familia ? 'Voltar ao acompanhamento' : 'Ir para o catálogo', href: c.familia ? c.base : '#/academy/catalogo' } });
  }
  // Curso de outra linha: o estudante só vê a linha adequada à própria etapa (CTX §12.4 tela 2)
  function foraDaLinha(c, curso) {
    var linha = db.get('academy_linhas', curso.linha_id);
    return P.vazio({ icone: 'lock', titulo: 'Curso de outra linha', texto: 'Este curso é da linha ' + (linha ? linha.nome : 'de outra etapa') + '. Aqui aparecem só os cursos da linha ' + (c.linha ? c.linha.nome : 'da sua etapa') + ', adequada à sua etapa.', acao: { rotulo: 'Ir para o catálogo', href: '#/academy/catalogo' } });
  }

  BFCO.views.academy.partes = {
    contexto: contexto, cabecalho: cabecalho, seloFormacao: seloFormacao, avisoSeparada: avisoSeparada, rodapeLegenda: rodapeLegenda, horas: horas, minutos: minutos,
    iconeTipo: iconeTipo, hrefCurso: hrefCurso, hrefAula: hrefAula, hrefCertificado: hrefCertificado, matriculaDe: matriculaDe, progressoDe: progressoDe,
    emAndamento: emAndamento, progresso: progresso, progressoPorModulo: progressoPorModulo, cardCurso: cardCurso, cardMatricula: cardMatricula,
    naoEncontrado: naoEncontrado, foraDaLinha: foraDaLinha
  };
})(window.BFCO);
