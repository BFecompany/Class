/* js/db/consultas.js — consultas nomeadas BFCO.q.* (MD §4; PLANO §1.5).
   Toda tela usa estas funções quando o número aparece em mais de uma tela: o mesmo valor em todo lugar.
   Agregados de rede (indicadores_*, contas_responsaveis, academy_indicadores) nunca são recalculados de linhas parciais;
   só a frequência da rede é calculada (ponderada por estudantes), nunca escrita. */
(function (BFCO) {
  'use strict';
  var db = BFCO.db, D = BFCO.datas;
  var q = BFCO.q;

  function soma(lista, campo) { return lista.reduce(function (s, l) { return s + (Number(l[campo]) || 0); }, 0); }
  function arred(n, casas) { var f = Math.pow(10, casas === undefined ? 1 : casas); return Math.round(n * f) / f; }
  function porId(lista, pk) { var m = {}; lista.forEach(function (l) { m[l[pk || 'id']] = l; }); return m; }

  /* ---------- Rede e escola ---------- */
  q.totaisRede = function () {
    var ind = db.select('indicadores_escola'), contas = db.select('contas_responsaveis');
    var estudantes = soma(ind, 'estudantes');
    var ponderada = estudantes ? ind.reduce(function (s, l) { return s + l.frequencia_periodo * l.estudantes; }, 0) / estudantes : 0;
    var vinculadas = soma(contas, 'vinculadas'), acessaram = soma(contas, 'acessaram_periodo');
    return {
      escolas: db.count('escolas'), estudantes: estudantes, turmas: soma(ind, 'turmas'), professores: soma(ind, 'professores'),
      capacidade: soma(ind, 'capacidade'), contasVinculadas: vinculadas, contasAcessaram: acessaram,
      adesaoPct: vinculadas ? arred(100 * acessaram / vinculadas, 1) : 0,
      frequenciaPonderada: arred(ponderada, 1)
    };
  };
  q.escola = function (escolaId) { return db.get('escolas', escolaId); };
  q.escolas = function () { return db.select('escolas', null, { ordenar: 'nome_curto' }); };
  q.indicadoresEscola = function (escolaId) {
    var ind = db.get('indicadores_escola', escolaId);
    if (!ind) { return null; }
    var pend = {};
    db.select('pendencias_escola', { escola_id: escolaId }).forEach(function (p) { pend[p.tipo] = p.quantidade; });
    if (escolaId === 'hz') { pend.diarios = q.diariosPendentes(escolaId, D.HOJE).length; }
    // E10: onde há registro nominal (Horizonte inteira; Mirante em amostra), Documentos e Justificativas vêm dos dados e
    // mudam com os envios da Família. Nas demais unidades vale o agregado de pendencias_escola.
    if (q.registrosNominais(escolaId)) {
      var doEscola = {};
      db.select('turmas', { escola_id: escolaId }).forEach(function (t) { db.select('matriculas', { turma_id: t.id }).forEach(function (m) { doEscola[m.estudante_id] = true; }); });
      pend.documentos = db.count('solicitacoes_documentos', function (s) { return s.escola_id === escolaId && s.situacao !== 'pronta'; });
      pend.justificativas = db.count('justificativas', function (j) { return !!doEscola[j.estudante_id] && j.situacao !== 'aceita'; });
    }
    var escola = db.get('escolas', escolaId);
    return Object.assign({}, ind, {
      escola: escola, turnos: escola ? escola.turnos.length : 0, ocupacaoPct: ind.capacidade ? arred(100 * ind.estudantes / ind.capacidade, 1) : 0,
      pendencias: pend, contas: db.get('contas_responsaveis', escolaId)
    });
  };
  q.indicadoresMensais = function (escolaId) {
    return db.select('indicadores_escola_mensal', escolaId ? { escola_id: escolaId } : null, { ordenar: 'mes' });
  };
  q.estudantesPorEtapa = function (escolaId) { return db.select('estudantes_por_etapa', escolaId ? { escola_id: escolaId } : null); };
  // Turmas com aula de hoje cujo diário ainda não foi salvo (Horizonte: calculado de aulas)
  q.diariosPendentes = function (escolaId, data) {
    var turmas = {}, lista = [];
    db.select('aulas', { data: data || D.HOJE, diario_situacao: 'pendente' }).forEach(function (a) {
      var t = db.get('turmas', a.turma_id);
      if (!t || t.escola_id !== escolaId || turmas[t.id]) { return; }
      turmas[t.id] = true;
      lista.push(t);
    });
    return lista;
  };

  /* ---------- Pessoas ---------- */
  q.usuarioDemo = function (perfil, persona) {
    var lista = db.select('usuarios_demo', { perfil: perfil });
    if ((perfil === 'estudante' || perfil === 'familia') && persona) {
      for (var i = 0; i < lista.length; i++) { if (lista[i].ref_id === persona) { return lista[i]; } }
    }
    return lista[0] || null;
  };
  q.usuarioDemoAtual = function () {
    var st = BFCO.store, perfil = st.get('perfil');
    if (!perfil) { return null; }
    return q.usuarioDemo(perfil, perfil === 'estudante' ? st.get('personaEstudante') : (perfil === 'familia' ? st.get('personaFamilia') : null));
  };
  q.estudante = function (estudanteId) { return db.get('estudantes', estudanteId); };
  q.matriculaAtiva = function (estudanteId) { return db.um('matriculas', { estudante_id: estudanteId, situacao: 'ativa' }); };
  q.turmaDoEstudante = function (estudanteId) {
    var m = q.matriculaAtiva(estudanteId);
    return m ? db.get('turmas', m.turma_id) : null;
  };
  q.turma = function (turmaId) {
    var t = db.get('turmas', turmaId);
    if (!t) { return null; }
    return Object.assign({}, t, { escola: db.get('escolas', t.escola_id), serie: db.get('series', t.serie_id), sala: db.get('salas', t.sala_id), regente: db.get('profissionais', t.regente_id), estudantes: db.count('matriculas', { turma_id: turmaId, situacao: 'ativa' }) });
  };
  q.turmasDaEscola = function (escolaId) {
    return db.select('turmas', { escola_id: escolaId }).map(function (t) { return q.turma(t.id); })
      .sort(function (a, b) { return (a.serie.ordem - b.serie.ordem) || (a.nome < b.nome ? -1 : 1); });
  };
  q.estudantesDaTurma = function (turmaId) {
    return db.select('matriculas', { turma_id: turmaId, situacao: 'ativa' })
      .map(function (m) { return db.get('estudantes', m.estudante_id); })
      .filter(Boolean)
      .sort(function (a, b) { return a.nome < b.nome ? -1 : (a.nome > b.nome ? 1 : 0); });
  };
  q.turmasDoProfessor = function (profissionalId) {
    var vistos = {}, lista = [];
    db.select('turma_disciplinas', { profissional_id: profissionalId }).forEach(function (td) {
      if (vistos[td.turma_id]) { vistos[td.turma_id].disciplinas.push(db.get('disciplinas', td.disciplina_id)); return; }
      var t = q.turma(td.turma_id);
      if (!t) { return; }
      vistos[td.turma_id] = Object.assign(t, { disciplinas: [db.get('disciplinas', td.disciplina_id)] });
      lista.push(vistos[td.turma_id]);
    });
    return lista.sort(function (a, b) { return a.nome < b.nome ? -1 : 1; });
  };
  q.disciplinasDaTurma = function (turmaId) {
    return db.select('turma_disciplinas', { turma_id: turmaId }).map(function (td) {
      return Object.assign({}, td, { disciplina: db.get('disciplinas', td.disciplina_id), profissional: db.get('profissionais', td.profissional_id) });
    }).sort(function (a, b) { return a.disciplina.nome < b.disciplina.nome ? -1 : 1; });
  };
  // Estudantes vinculados a um responsável (só vínculos autorizados), com turma e escola
  q.estudantesDaFamilia = function (responsavelId) {
    return db.select('vinculos', { responsavel_id: responsavelId, autorizado: true }).map(function (v) {
      var e = db.get('estudantes', v.estudante_id), tb = q.turmaDoEstudante(v.estudante_id), t = tb ? q.turma(tb.id) : null;
      return Object.assign({}, e, { vinculo: v, turma: t, escola: t ? t.escola : null, pode_ver_academy: v.pode_ver_academy });
    });
  };
  q.vinculoAutorizado = function (responsavelId, estudanteId) {
    return !!db.um('vinculos', { responsavel_id: responsavelId, estudante_id: estudanteId, autorizado: true });
  };
  q.responsaveisDoEstudante = function (estudanteId) {
    return db.select('vinculos', { estudante_id: estudanteId }).map(function (v) { return Object.assign({}, db.get('responsaveis', v.responsavel_id), { vinculo: v }); });
  };
  q.idadeEstudante = function (estudanteId) { var e = db.get('estudantes', estudanteId); return e ? D.idade(e.data_nascimento) : null; };
  q.linhaAcademyDoEstudante = function (estudanteId) {
    var idade = q.idadeEstudante(estudanteId);
    if (idade === null) { return null; }
    var linhas = db.select('academy_linhas', { oferta_escolar: true });
    for (var i = 0; i < linhas.length; i++) { if (idade >= linhas[i].idade_min && idade <= linhas[i].idade_max) { return linhas[i]; } }
    return null;
  };

  /* ---------- Frequência e diário ---------- */
  function faixaPeriodo(periodoId) {
    var p = periodoId ? db.get('periodos', periodoId) : db.get('periodos', D.periodoAtual().id);
    return p ? { de: p.inicio, ate: p.fim, periodo: p } : { de: null, ate: null, periodo: null };
  }
  q.frequenciaEstudante = function (estudanteId, periodoId) {
    var f = faixaPeriodo(periodoId);
    var aulas = porId(db.select('aulas', function (a) { return D.entre(a.data, f.de, f.ate); }));
    var c = { presencas: 0, ausencias: 0, justificadas: 0, total: 0 };
    db.select('frequencias', { estudante_id: estudanteId }).forEach(function (fr) {
      if (!aulas[fr.aula_id]) { return; }
      c.total++;
      if (fr.situacao === 'presente') { c.presencas++; } else if (fr.situacao === 'justificada') { c.justificadas++; } else { c.ausencias++; }
    });
    c.pct = c.total ? arred(100 * c.presencas / c.total, 1) : null;
    c.semRegistros = c.total === 0;
    c.periodo = f.periodo;
    return c;
  };
  q.frequenciaTurma = function (turmaId, periodoId) {
    var f = faixaPeriodo(periodoId);
    var aulas = porId(db.select('aulas', function (a) { return a.turma_id === turmaId && D.entre(a.data, f.de, f.ate); }));
    var total = 0, presentes = 0;
    db.select('frequencias', function (fr) { return !!aulas[fr.aula_id]; }).forEach(function (fr) { total++; if (fr.situacao === 'presente') { presentes++; } });
    return { pct: total ? arred(100 * presentes / total, 1) : null, total: total, presentes: presentes, periodo: f.periodo };
  };
  // Aulas do dia e a chamada (ou a sugestão "presente" para salvar)
  q.diarioDoDia = function (turmaId, data) {
    data = data || D.HOJE;
    var aulas = db.select('aulas', { turma_id: turmaId, data: data }, { ordenar: 'ordem' }).map(function (a) {
      return Object.assign({}, a, { disciplina: db.get('disciplinas', a.disciplina_id), profissional: db.get('profissionais', a.profissional_id) });
    });
    var estudantes = q.estudantesDaTurma(turmaId);
    var registros = {};
    aulas.forEach(function (a) { db.select('frequencias', { aula_id: a.id }).forEach(function (fr) { registros[fr.estudante_id] = fr; }); });
    var salvo = aulas.length > 0 && aulas.every(function (a) { return a.diario_situacao === 'salvo'; });
    var chamada = estudantes.map(function (e) {
      var r = registros[e.id];
      return { estudante: e, situacao: r ? r.situacao : 'presente', sugerido: !r, justificativa_id: r ? r.justificativa_id : null };
    });
    return { data: data, turma: q.turma(turmaId), aulas: aulas, chamada: chamada, salvo: salvo, pendente: aulas.length > 0 && !salvo };
  };

  /* ---------- Agenda ---------- */
  function itemEvento(e) {
    return { id: e.id, origem: 'evento', tipo: e.tipo, titulo: e.titulo, descricao: e.descricao, inicio: e.inicio, fim: e.fim, local: e.local, publico: e.publico, escopo: e.escopo, turma_id: e.turma_id, escola_id: e.escola_id, atividade_id: e.atividade_id, evento: e };
  }
  function itemAtividade(a) {
    var d = db.get('disciplinas', a.disciplina_id);
    return { id: 'atv:' + a.id, origem: 'atividade', tipo: 'entrega', titulo: 'Entrega: ' + a.titulo, descricao: (d ? d.nome : '') + ' · ' + BFCO.textos.rotulo('tipoAtividade', a.tipo), inicio: a.prazo + 'T23:59', fim: null, local: null, publico: 'todos', escopo: 'turma', turma_id: a.turma_id, escola_id: null, atividade_id: a.id, atividade: a, disciplina: d };
  }
  q.agendaTurma = function (turmaId, de, ate) {
    var turma = db.get('turmas', turmaId);
    if (!turma) { return []; }
    var itens = db.select('eventos', function (e) {
      if (!D.entre(e.inicio, de, ate)) { return false; }
      if (e.escopo === 'turma') { return e.turma_id === turmaId; }
      if (e.escopo === 'escola') { return e.escola_id === turma.escola_id; }
      return e.escopo === 'rede';
    }).map(itemEvento);
    var comEvento = {};
    itens.forEach(function (i) { if (i.atividade_id) { comEvento[i.atividade_id] = true; } });
    db.select('atividades', function (a) { return a.turma_id === turmaId && a.situacao === 'publicada' && a.prazo && !comEvento[a.id] && D.entre(a.prazo, de, ate); })
      .forEach(function (a) { itens.push(itemAtividade(a)); });
    itens.forEach(function (i) { if (i.atividade_id && !i.atividade) { i.atividade = db.get('atividades', i.atividade_id); if (i.atividade) { i.disciplina = db.get('disciplinas', i.atividade.disciplina_id); } } });
    return itens.sort(function (a, b) { return a.inicio < b.inicio ? -1 : (a.inicio > b.inicio ? 1 : 0); });
  };
  q.agendaFamilia = function (responsavelId, estudanteId, de, ate) {
    if (!q.vinculoAutorizado(responsavelId, estudanteId)) { return []; }
    var turma = q.turmaDoEstudante(estudanteId);
    var itens = turma ? q.agendaTurma(turma.id, de, ate).filter(function (i) { return i.publico !== 'equipe' && !(i.origem === 'atividade' && i.atividade && !i.atividade.visivel_familia); }) : [];
    db.select('reunioes', function (r) { return r.responsavel_id === responsavelId && (!r.estudante_id || r.estudante_id === estudanteId) && D.entre(r.inicio, de, ate) && r.situacao !== 'cancelada'; })
      .forEach(function (r) {
        var p = db.get('profissionais', r.profissional_id);
        itens.push({ id: 'reu:' + r.id, origem: 'reuniao', tipo: 'reuniao', titulo: 'Reunião com ' + (p ? p.nome : 'a escola'), descricao: BFCO.textos.situacao('reuniao', r.situacao).rotulo, inicio: r.inicio, fim: null, local: null, publico: 'familias', escopo: 'escola', escola_id: r.escola_id, reuniao: r });
      });
    return itens.sort(function (a, b) { return a.inicio < b.inicio ? -1 : (a.inicio > b.inicio ? 1 : 0); });
  };
  q.agendaEscola = function (escolaId, de, ate) {
    return db.select('eventos', function (e) { return D.entre(e.inicio, de, ate) && (e.escopo === 'rede' || e.escola_id === escolaId); }).map(itemEvento)
      .sort(function (a, b) { return a.inicio < b.inicio ? -1 : 1; });
  };

  /* ---------- Atividades, boletim ---------- */
  q.atividadesEstudante = function (estudanteId) {
    var turma = q.turmaDoEstudante(estudanteId);
    if (!turma) { return []; }
    return db.select('atividades', { turma_id: turma.id, situacao: 'publicada', visivel_estudante: true }, { ordenar: 'prazo' }).map(function (a) {
      var ent = db.um('entregas', { atividade_id: a.id, estudante_id: estudanteId });
      return Object.assign({}, a, { disciplina: db.get('disciplinas', a.disciplina_id), profissional: db.get('profissionais', a.profissional_id), entrega: ent, situacaoEntrega: ent ? ent.situacao : 'pendente' });
    });
  };
  q.atividadesTurma = function (turmaId) {
    return db.select('atividades', { turma_id: turmaId }, { ordenar: ['-publicada_em', '-prazo'] }).map(function (a) {
      var ents = db.select('entregas', { atividade_id: a.id });
      var c = { total: ents.length, entregue: 0, pendente: 0, em_revisao: 0, devolvida: 0, atrasada: 0 };
      ents.forEach(function (e) { c[e.situacao] = (c[e.situacao] || 0) + 1; });
      return Object.assign({}, a, { disciplina: db.get('disciplinas', a.disciplina_id), entregas: c });
    });
  };
  q.boletim = function (estudanteId) {
    var turma = q.turmaDoEstudante(estudanteId);
    if (!turma) { return { disciplinas: [], periodos: [] }; }
    var periodos = db.select('periodos', null, { ordenar: 'ordem' });
    var avals = porId(db.select('avaliacoes', { turma_id: turma.id, publicada_familia: true }));
    var acum = {};
    db.select('notas', { estudante_id: estudanteId }).forEach(function (n) {
      var av = avals[n.avaliacao_id];
      if (!av) { return; }
      var k = av.disciplina_id;
      acum[k] = acum[k] || {};
      acum[k][av.periodo_id] = acum[k][av.periodo_id] || { soma: 0, peso: 0, notas: [] };
      acum[k][av.periodo_id].soma += n.valor * (av.peso || 1);
      acum[k][av.periodo_id].peso += (av.peso || 1);
      acum[k][av.periodo_id].notas.push(Object.assign({}, n, { avaliacao: av }));
    });
    var disciplinas = Object.keys(acum).map(function (k) {
      var porPeriodo = {};
      periodos.forEach(function (p) { var a = acum[k][p.id]; porPeriodo[p.id] = a ? arred(a.soma / a.peso, 1) : null; });
      return { disciplina: db.get('disciplinas', k), porPeriodo: porPeriodo, detalhe: acum[k] };
    }).sort(function (a, b) { return a.disciplina.nome < b.disciplina.nome ? -1 : 1; });
    return { disciplinas: disciplinas, periodos: periodos, frequencia: q.frequenciaEstudante(estudanteId) };
  };

  /* ---------- Notificações ---------- */
  q.notificacoes = function (usuarioDemoId, opts) {
    var ud = db.get('usuarios_demo', usuarioDemoId);
    if (!ud) { return { lista: [], naoLidas: 0 }; }
    var tipoRef = { profissionais: 'profissional', responsaveis: 'responsavel', estudantes: 'estudante' }[ud.ref_tabela];
    // Gestão (E10): a persona representa a direção da unidade em uso; trocar de unidade troca de quem é o sino
    var refId = ud.ref_id, escolaUso = opts && opts.escolaId ? db.get('escolas', opts.escolaId) : null;
    if (ud.perfil === 'gestao' && escolaUso && escolaUso.responsavel_id) { refId = escolaUso.responsavel_id; }
    var lista = db.select('notificacoes', function (n) {
      return (n.destinatario_tipo === 'usuario_demo' && n.destinatario_id === ud.id) || (n.destinatario_tipo === tipoRef && n.destinatario_id === refId);
    }, { ordenar: '-criada_em' });
    // Família: só o que diz respeito ao estudante selecionado (E6; CTX §8)
    if (opts && opts.estudanteId) { lista = lista.filter(function (n) { return q.notificacaoDoEstudante(n, opts.estudanteId); }); }
    return { lista: lista, naoLidas: lista.filter(function (n) { return !n.lida; }).length, usuario: ud };
  };

  /* ---------- Merenda ---------- */
  q.cardapioSemana = function (escolaId, dataRef) {
    return D.diasDaSemana(dataRef || D.HOJE).map(function (data) {
      var linhas = db.select('cardapios', { escola_id: escolaId, data: data }, { ordenar: 'refeicao' });
      var sit = linhas.length ? linhas[0].situacao : (D.diaLetivo(data) ? 'planejado' : 'sem_aula');
      return { data: data, letivo: D.diaLetivo(data), feriado: D.feriado(data), situacao: sit, refeicoes: linhas, hoje: data === D.HOJE };
    });
  };

  /* ---------- Academy ---------- */
  q.aulasDoCurso = function (cursoId) {
    var modulos = db.select('academy_modulos', { curso_id: cursoId }, { ordenar: 'ordem' });
    var aulas = [];
    modulos.forEach(function (m) { db.select('academy_aulas', { modulo_id: m.id }, { ordenar: 'ordem' }).forEach(function (a) { aulas.push(Object.assign({}, a, { modulo: m })); }); });
    return { modulos: modulos, aulas: aulas };
  };
  q.progressoCurso = function (matriculaId) {
    var m = db.get('academy_matriculas', matriculaId);
    if (!m) { return null; }
    var curso = db.get('academy_cursos', m.curso_id);
    var ac = q.aulasDoCurso(m.curso_id);
    var feitas = {};
    db.select('academy_progresso', { matricula_id: matriculaId }).forEach(function (p) { feitas[p.aula_id] = p; });
    var concluidas = ac.aulas.filter(function (a) { return !!feitas[a.id]; }).length;
    var total = ac.aulas.length;
    var pct = total ? Math.round(100 * concluidas / total) : 0;
    var proxima = null;
    for (var i = 0; i < ac.aulas.length; i++) { if (!feitas[ac.aulas[i].id]) { proxima = ac.aulas[i]; break; } }
    var porModulo = ac.modulos.map(function (mod) {
      var as = ac.aulas.filter(function (a) { return a.modulo_id === mod.id; });
      var c = as.filter(function (a) { return !!feitas[a.id]; }).length;
      return { modulo: mod, total: as.length, concluidas: c, pct: as.length ? Math.round(100 * c / as.length) : 0 };
    });
    var concluido = total > 0 && concluidas === total;
    var minutosFeitos = ac.aulas.filter(function (a) { return !!feitas[a.id]; }).reduce(function (s, a) { return s + (a.duracao_min || 0); }, 0);
    return {
      matricula: m, curso: curso, linha: curso ? db.get('academy_linhas', curso.linha_id) : null, total: total, concluidas: concluidas, pct: pct,
      proxima: proxima, porModulo: porModulo, concluido: concluido, feitas: feitas, aulas: ac.aulas, modulos: ac.modulos, minutosFeitos: minutosFeitos,
      situacao: concluido ? 'concluido' : (concluidas > 0 ? 'em_andamento' : 'nao_iniciado'),
      certificado: db.um('academy_certificados', { matricula_id: matriculaId })
    };
  };
  q.matriculasAcademy = function (estudanteId) {
    return db.select('academy_matriculas', { estudante_id: estudanteId }, { ordenar: '-iniciada_em' }).map(function (m) { return q.progressoCurso(m.id); });
  };
  q.cursosDaLinha = function (linhaId) { return db.select('academy_cursos', linhaId ? { linha_id: linhaId } : null, { ordenar: 'titulo' }); };
  // Ativos, conclusões e horas sempre separados; nunca somados entre si (CTX §13.2)
  q.academyRede = function (filtros) {
    filtros = filtros || {};
    var linhas = db.select('academy_indicadores', function (l) {
      return (!filtros.escolaId || l.escola_id === filtros.escolaId) && (!filtros.linhaId || l.linha_id === filtros.linhaId);
    });
    function agrupar(campo) {
      var m = {};
      linhas.forEach(function (l) { m[l[campo]] = m[l[campo]] || { chave: l[campo], estudantes_ativos: 0, conclusoes: 0, horas: 0 }; m[l[campo]].estudantes_ativos += l.estudantes_ativos; m[l[campo]].conclusoes += l.conclusoes; m[l[campo]].horas += l.horas; });
      return Object.keys(m).map(function (k) { return m[k]; });
    }
    var totais = { estudantes_ativos: soma(linhas, 'estudantes_ativos'), conclusoes: soma(linhas, 'conclusoes'), horas: soma(linhas, 'horas') };
    var rede = q.totaisRede();
    totais.participacaoPct = rede.estudantes ? arred(100 * totais.estudantes_ativos / rede.estudantes, 1) : 0;
    return { totais: totais, porLinha: agrupar('linha_id'), porEscola: agrupar('escola_id'), temas: db.select('academy_temas_uso', null, { ordenar: '-inscricoes' }) };
  };

  /* ---------- Operações, comunicação (apoio às telas) ---------- */
  q.conversasDe = function (filtro) {
    return db.select('conversas', filtro).map(function (c) {
      var msgs = db.select('mensagens', { conversa_id: c.id }, { ordenar: 'enviada_em' });
      return Object.assign({}, c, { mensagens: msgs, ultima: msgs[msgs.length - 1] || null, profissional: db.get('profissionais', c.profissional_id), responsavel: c.responsavel_id ? db.get('responsaveis', c.responsavel_id) : null, estudante: c.estudante_id ? db.get('estudantes', c.estudante_id) : null });
    }).sort(function (a, b) { var ua = a.ultima ? a.ultima.enviada_em : '', ub = b.ultima ? b.ultima.enviada_em : ''; return ua < ub ? 1 : -1; });
  };
  q.comunicadosPara = function (opts) {
    // opts: { escolaId, turmaId, publico: ['familias','todos'] }
    return db.select('comunicados', function (c) {
      if (c.agendado_para && c.agendado_para > D.AGORA) { return false; }
      if (opts.publico && opts.publico.indexOf(c.publico) < 0) { return false; }
      if (c.escopo === 'rede') { return true; }
      if (c.escopo === 'escola') { return c.escola_id === opts.escolaId; }
      return c.turma_id === opts.turmaId;
    }, { ordenar: '-publicado_em' }).map(function (c) {
      var leituras = db.select('leituras_comunicado', { comunicado_id: c.id });
      return Object.assign({}, c, { leituras: leituras.length, confirmadas: leituras.filter(function (l) { return l.confirmado; }).length, autor: db.get('profissionais', c.autor_id) });
    });
  };
  q.leituraDe = function (comunicadoId, responsavelId) { return db.um('leituras_comunicado', { comunicado_id: comunicadoId, responsavel_id: responsavelId }); };
  /* ---------- Apoio às telas da E3 (Professor, Família, Estudante) ---------- */
  // Grade de hoje de uma turma, na ordem das aulas, com a disciplina
  q.horariosDoDia = function (turmaId, data) {
    var ds = D.diaSemana(data || D.HOJE);
    return db.select('horarios', { turma_id: turmaId, dia_semana: ds }, { ordenar: 'ordem' }).map(function (hr) { return Object.assign({}, hr, { disciplina: db.get('disciplinas', hr.disciplina_id) }); });
  };
  // Disciplinas oficiais que um profissional leciona numa turma (currículo já definido pela rede; CTX §2.3)
  q.disciplinasDoProfissionalNaTurma = function (turmaId, profissionalId) {
    return q.disciplinasDaTurma(turmaId).filter(function (td) { return td.profissional_id === profissionalId; });
  };
  q.atividade = function (atividadeId) {
    var a = db.get('atividades', atividadeId);
    if (!a) { return null; }
    return Object.assign({}, a, { disciplina: db.get('disciplinas', a.disciplina_id), profissional: db.get('profissionais', a.profissional_id), turma: q.turma(a.turma_id) });
  };
  // Entregas de uma atividade, em ordem alfabética (nunca por nota ou desempenho: sem ranking)
  q.entregasDaAtividade = function (atividadeId) {
    return db.select('entregas', { atividade_id: atividadeId }).map(function (e) { return Object.assign({}, e, { estudante: db.get('estudantes', e.estudante_id) }); })
      .filter(function (e) { return !!e.estudante; })
      .sort(function (a, b) { return a.estudante.nome < b.estudante.nome ? -1 : (a.estudante.nome > b.estudante.nome ? 1 : 0); });
  };
  // Agenda de um professor: todas as suas turmas (sem repetir eventos de escola/rede) + reuniões dele
  q.agendaProfessor = function (profissionalId, de, ate) {
    var vistos = {}, itens = [];
    q.turmasDoProfessor(profissionalId).forEach(function (t) {
      q.agendaTurma(t.id, de, ate).forEach(function (i) { if (vistos[i.id]) { return; } vistos[i.id] = true; itens.push(Object.assign({}, i, { turma: i.turma_id ? db.get('turmas', i.turma_id) : null })); });
    });
    db.select('reunioes', function (r) { return r.profissional_id === profissionalId && D.entre(r.inicio, de, ate) && r.situacao !== 'cancelada'; }).forEach(function (r) {
      var resp = db.get('responsaveis', r.responsavel_id), est = db.get('estudantes', r.estudante_id);
      itens.push({ id: 'reu:' + r.id, origem: 'reuniao', tipo: 'reuniao', titulo: 'Reunião com ' + (resp ? resp.nome : 'responsável'), descricao: (est ? 'Sobre ' + est.nome + ' · ' : '') + BFCO.textos.situacao('reuniao', r.situacao).rotulo, inicio: r.inicio, fim: null, local: null, publico: 'equipe', escopo: 'escola', escola_id: r.escola_id, reuniao: r });
    });
    return itens.sort(function (a, b) { return a.inicio < b.inicio ? -1 : (a.inicio > b.inicio ? 1 : 0); });
  };
  // Conversas institucionais de um profissional, por canal ('professor' = com responsáveis; 'estudante_professor' = com estudantes das próprias disciplinas)
  q.conversasDoProfissional = function (profissionalId, canais) {
    return q.conversasDe(function (c) { return c.profissional_id === profissionalId && (!canais || canais.indexOf(c.canal) >= 0); }).map(function (c) {
      return Object.assign(c, { turma: c.turma_id ? db.get('turmas', c.turma_id) : null });
    });
  };
  q.conversa = function (conversaId) { var l = q.conversasDe({ id: conversaId }); return l.length ? Object.assign(l[0], { turma: l[0].turma_id ? db.get('turmas', l[0].turma_id) : null }) : null; };
  // Notificação ainda não lida de um destinatário sobre uma referência (base do selo "Nova")
  q.notificacaoNaoLida = function (destTipo, destId, refTabela, refId) {
    return db.um('notificacoes', { destinatario_tipo: destTipo, destinatario_id: destId, ref_tabela: refTabela, ref_id: refId, lida: false });
  };
  q.materiaisDaTurma = function (turmaId) {
    return db.select('materiais', { turma_id: turmaId }, { ordenar: '-publicado_em' }).map(function (m) { return Object.assign({}, m, { disciplina: db.get('disciplinas', m.disciplina_id) }); });
  };
  /* ---------- Apoio às telas da E4 (Gestão escolar) ---------- */
  // Uma unidade tem dado nominal quando as turmas cadastradas batem com o indicador agregado (na demonstração: só a Horizonte).
  q.escolaTemDadosNominais = function (escolaId) {
    var ind = db.get('indicadores_escola', escolaId);
    return !!ind && db.count('turmas', { escola_id: escolaId }) === ind.turmas;
  };
  // E10: 'completo' (todas as turmas cadastradas: Horizonte), 'amostra' (parte das turmas: Mirante, 1 de 28) ou null (só agregados)
  q.registrosNominais = function (escolaId) {
    var ind = db.get('indicadores_escola', escolaId), n = db.count('turmas', { escola_id: escolaId });
    if (!ind || !n) { return null; }
    return n === ind.turmas ? 'completo' : 'amostra';
  };
  // Salas e espaços da unidade: o total é o do cadastro da rede (escolas.salas); onde a tabela salas tem todos (Horizonte),
  // dá para separar as salas de aula dos demais espaços. As telas mostram sempre este total, nunca uma contagem própria.
  q.salasDaEscola = function (escolaId) {
    var e = db.get('escolas', escolaId), lista = db.select('salas', { escola_id: escolaId });
    var aula = lista.filter(function (s) { return s.tipo === 'aula'; }).length;
    return { total: e ? e.salas : 0, lista: lista, detalhadas: lista.length, completo: !!e && lista.length === e.salas, aula: aula, outros: lista.length - aula };
  };
  // De onde vem cada número de pendência de q.indicadoresEscola: 'registros' (calculado dos pedidos cadastrados), 'aulas'
  // (calculado das aulas de hoje) ou 'unidade' (agregado informado, em pendencias_escola). Mantém a regra num lugar só.
  q.origemPendencias = function (escolaId) {
    var reg = q.registrosNominais(escolaId);
    return { registros: reg, documentos: reg ? 'registros' : 'unidade', justificativas: reg ? 'registros' : 'unidade', diarios: escolaId === 'hz' ? 'aulas' : 'unidade', solicitacoes: 'unidade' };
  };
  // Descrição da amostra nominal de uma unidade: turmas e estudantes cadastrados diante do agregado publicado
  q.amostraNominal = function (escolaId) {
    if (q.registrosNominais(escolaId) !== 'amostra') { return null; }
    var ind = db.get('indicadores_escola', escolaId), turmas = db.select('turmas', { escola_id: escolaId });
    var est = turmas.reduce(function (s, t) { return s + db.count('matriculas', { turma_id: t.id, situacao: 'ativa' }); }, 0);
    return { turmas: turmas, estudantes: est, deTurmas: ind.turmas, deEstudantes: ind.estudantes };
  };
  // Conversas Estudante–professor da unidade, para a supervisão da coordenação (só leitura; mais recentes primeiro)
  q.conversasSupervisao = function (escolaId) {
    return q.conversasDe(function (c) { return c.escola_id === escolaId && c.canal === 'estudante_professor'; }).map(function (c) { return Object.assign(c, { turma: c.turma_id ? db.get('turmas', c.turma_id) : null }); });
  };
  // Estudantes da unidade com matrícula, turma e primeiro responsável (ordem alfabética; nunca por desempenho)
  q.estudantesDaEscola = function (escolaId) {
    var turmas = {};
    db.select('turmas', { escola_id: escolaId }).forEach(function (t) { turmas[t.id] = t; });
    var vinculos = {};
    db.select('vinculos').forEach(function (v) { if (!vinculos[v.estudante_id]) { vinculos[v.estudante_id] = v; } });
    return db.select('matriculas', function (m) { return !!turmas[m.turma_id]; }).map(function (m) {
      var e = db.get('estudantes', m.estudante_id), t = turmas[m.turma_id], v = vinculos[m.estudante_id];
      return e ? Object.assign({}, e, { matricula: m, turma: t, serie: db.get('series', t.serie_id), responsavel: v ? db.get('responsaveis', v.responsavel_id) : null, vinculo: v || null }) : null;
    }).filter(Boolean).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR', { numeric: true }); });
  };
  // Frequência de todos os estudantes de uma vez (um passo pelas frequências): estudante_id → { presencas, ausencias, justificadas, total, pct }
  q.frequenciaPorEstudante = function (periodoId) {
    var f = faixaPeriodo(periodoId);
    var aulas = porId(db.select('aulas', function (a) { return D.entre(a.data, f.de, f.ate); }));
    var m = {};
    db.select('frequencias').forEach(function (fr) {
      if (!aulas[fr.aula_id]) { return; }
      var c = m[fr.estudante_id] || (m[fr.estudante_id] = { presencas: 0, ausencias: 0, justificadas: 0, total: 0, pct: null });
      c.total++;
      if (fr.situacao === 'presente') { c.presencas++; } else if (fr.situacao === 'justificada') { c.justificadas++; } else { c.ausencias++; }
    });
    Object.keys(m).forEach(function (k) { m[k].pct = m[k].total ? arred(100 * m[k].presencas / m[k].total, 1) : null; });
    return m;
  };
  // Ausências de um estudante no período, agrupadas por dia (para a aba Frequência do detalhe do aluno)
  q.ausenciasEstudante = function (estudanteId, periodoId) {
    var f = faixaPeriodo(periodoId);
    var aulas = porId(db.select('aulas', function (a) { return D.entre(a.data, f.de, f.ate); }));
    var porDia = {};
    db.select('frequencias', { estudante_id: estudanteId }).forEach(function (fr) {
      var a = aulas[fr.aula_id];
      if (!a || fr.situacao === 'presente') { return; }
      var d = porDia[a.data] || (porDia[a.data] = { data: a.data, situacao: fr.situacao, aulas: 0, justificativa: fr.justificativa_id ? db.get('justificativas', fr.justificativa_id) : null });
      d.aulas++;
    });
    return Object.keys(porDia).sort().reverse().map(function (k) { return porDia[k]; });
  };
  // Situação do diário de uma turma por dia letivo (do mais recente ao mais antigo), com a frequência do dia
  q.diariosDaTurma = function (turmaId, limite) {
    var aulasPorDia = {};
    db.select('aulas', { turma_id: turmaId }).forEach(function (a) { (aulasPorDia[a.data] = aulasPorDia[a.data] || []).push(a); });
    var dias = Object.keys(aulasPorDia).sort().reverse();
    if (limite) { dias = dias.slice(0, limite); }
    return dias.map(function (d) {
      var aulas = aulasPorDia[d].sort(function (a, b) { return a.ordem - b.ordem; });
      var salvo = aulas.every(function (a) { return a.diario_situacao === 'salvo'; });
      var ids = porId(aulas), total = 0, presentes = 0;
      db.select('frequencias', function (fr) { return !!ids[fr.aula_id]; }).forEach(function (fr) { total++; if (fr.situacao === 'presente') { presentes++; } });
      return { data: d, aulas: aulas.map(function (a) { return Object.assign({}, a, { disciplina: db.get('disciplinas', a.disciplina_id) }); }), salvo: salvo, situacao: salvo ? 'salvo' : 'pendente', pct: total ? arred(100 * presentes / total, 1) : null };
    });
  };
  // Resumo do diário no bimestre: aulas registradas e salvas
  q.resumoDiarioTurma = function (turmaId, periodoId) {
    var f = faixaPeriodo(periodoId);
    var aulas = db.select('aulas', function (a) { return a.turma_id === turmaId && D.entre(a.data, f.de, f.ate); });
    var salvas = aulas.filter(function (a) { return a.diario_situacao === 'salvo'; }).length;
    return { aulas: aulas.length, salvas: salvas, pendentes: aulas.length - salvas, pct: aulas.length ? arred(100 * salvas / aulas.length, 1) : null, periodo: f.periodo };
  };
  // Grade semanal de uma turma: dia_semana → ordem → horário com disciplina
  q.gradeDaTurma = function (turmaId) {
    var lista = db.select('horarios', { turma_id: turmaId }, { ordenar: ['dia_semana', 'ordem'] });
    var slots = {}, dias = {};
    lista.forEach(function (hr) {
      slots[hr.ordem] = slots[hr.ordem] || { ordem: hr.ordem, inicio: hr.inicio, fim: hr.fim };
      (dias[hr.dia_semana] = dias[hr.dia_semana] || {})[hr.ordem] = Object.assign({}, hr, { disciplina: db.get('disciplinas', hr.disciplina_id) });
    });
    return { slots: Object.keys(slots).map(function (k) { return slots[k]; }).sort(function (a, b) { return a.ordem - b.ordem; }), dias: dias, vazia: !lista.length };
  };
  // Avaliações agendadas (de hoje em diante) das turmas da unidade
  q.avaliacoesDaEscola = function (escolaId, aPartirDe) {
    var turmas = {};
    db.select('turmas', { escola_id: escolaId }).forEach(function (t) { turmas[t.id] = t; });
    return db.select('avaliacoes', function (a) { return !!turmas[a.turma_id] && (!aPartirDe || a.data >= aPartirDe); }, { ordenar: 'data' }).map(function (a) {
      return Object.assign({}, a, { turma: turmas[a.turma_id], disciplina: db.get('disciplinas', a.disciplina_id), periodo: db.get('periodos', a.periodo_id) });
    });
  };
  // Comunicados visíveis à gestão da unidade (rede + escola + turmas da escola), com leituras e o total de destinatários
  q.comunicadosDaEscola = function (escolaId) {
    var responsaveisEscola = {};
    q.estudantesDaEscola(escolaId).forEach(function (e) { db.select('vinculos', { estudante_id: e.id, autorizado: true }).forEach(function (v) { responsaveisEscola[v.responsavel_id] = true; }); });
    var totalResp = Object.keys(responsaveisEscola).length;
    return db.select('comunicados', function (c) { return c.escopo === 'rede' || c.escola_id === escolaId; }, { ordenar: '-publicado_em' }).map(function (c) {
      var leituras = db.select('leituras_comunicado', { comunicado_id: c.id });
      var destinatarios = null;
      if (c.publico === 'familias' || c.publico === 'todos') {
        if (c.escopo === 'turma') { destinatarios = db.count('vinculos', function (v) { return v.autorizado && !!db.um('matriculas', { estudante_id: v.estudante_id, turma_id: c.turma_id, situacao: 'ativa' }); }); }
        else { destinatarios = totalResp; }
      }
      return Object.assign({}, c, { leituras: leituras.length, confirmadas: leituras.filter(function (l) { return l.confirmado; }).length, destinatarios: destinatarios, autor: db.get('profissionais', c.autor_id), turma: c.turma_id ? db.get('turmas', c.turma_id) : null, agendado: !!(c.agendado_para && c.agendado_para > D.AGORA) });
    });
  };
  q.conversasDaEscola = function (escolaId) { return q.conversasDe({ escola_id: escolaId }).map(function (c) { return Object.assign(c, { turma: c.turma_id ? db.get('turmas', c.turma_id) : null }); }); };
  q.reunioesDaEscola = function (escolaId) {
    return db.select('reunioes', { escola_id: escolaId }, { ordenar: '-inicio' }).map(function (r) {
      return Object.assign({}, r, { responsavel: db.get('responsaveis', r.responsavel_id), profissional: db.get('profissionais', r.profissional_id), estudante: r.estudante_id ? db.get('estudantes', r.estudante_id) : null });
    });
  };
  q.solicitacoesDaEscola = function (escolaId) {
    return db.select('solicitacoes_documentos', { escola_id: escolaId }, { ordenar: '-atualizada_em' }).map(function (s) {
      return Object.assign({}, s, { estudante: db.get('estudantes', s.estudante_id), responsavel: db.get('responsaveis', s.responsavel_id) });
    });
  };
  // Merenda: execução recente, estoque com itens abaixo do mínimo e contagem de restrições (só o número; detalhe restrito)
  q.execucaoMerenda = function (escolaId, limite) {
    var lista = db.select('execucao_merenda', { escola_id: escolaId }, { ordenar: '-data' });
    var media = lista.length ? Math.round(soma(lista, 'refeicoes_servidas') / lista.length) : 0;
    var sobras = lista.length ? arred(soma(lista, 'sobras_kg') / lista.length, 1) : 0;
    return { ultima: lista[0] || null, recentes: (limite ? lista.slice(0, limite) : lista).reverse(), mediaServidas: media, mediaSobras: sobras, dias: lista.length };
  };
  q.estoqueMerenda = function (escolaId) {
    var itens = db.select('estoque_itens', { escola_id: escolaId }, { ordenar: 'item' }).map(function (i) { return Object.assign({}, i, { abaixo: i.quantidade < i.minimo }); });
    return { itens: itens, abaixo: itens.filter(function (i) { return i.abaixo; }).length };
  };
  q.restricoesAlimentaresDaEscola = function (escolaId) {
    var ids = {};
    q.estudantesDaEscola(escolaId).forEach(function (e) { ids[e.id] = true; });
    return db.count('restricoes_alimentares', function (r) { return !!ids[r.estudante_id]; });
  };
  // Pendências do estudante que a secretaria escolar acompanha (contagens; nada sensível)
  q.pendenciasEstudante = function (estudanteId) {
    return {
      documentos: db.select('solicitacoes_documentos', function (s) { return s.estudante_id === estudanteId && s.situacao !== 'pronta'; }),
      justificativas: db.select('justificativas', function (j) { return j.estudante_id === estudanteId && j.situacao !== 'aceita'; }),
      autorizacoes: db.select('autorizacoes', { estudante_id: estudanteId, situacao: 'pendente' }),
      entregasPendentes: db.count('entregas', function (e) { var a = db.get('atividades', e.atividade_id); return e.estudante_id === estudanteId && a && a.situacao === 'publicada' && (e.situacao === 'pendente' || e.situacao === 'atrasada'); })
    };
  };

  /* ---------- Apoio às telas da E5 (Secretaria: visão macro) ----------
     Só agregados: nenhuma consulta daqui devolve estudante, responsável ou registro individual (CTX §5.3).
     Frequência da rede: q.totaisRede() (ponderada por estudantes). Para um recorte mensal, a mesma ponderação mês a mês. */
  q.rede = function () { return db.select("rede")[0] || null; };
  // Meses com indicador mensal (AAAA-MM), em ordem; com periodoId, só os meses que terminam dentro do bimestre
  q.mesesComIndicador = function (periodoId) {
    var vistos = {}, meses = [];
    db.select("indicadores_escola_mensal").forEach(function (m) { if (!vistos[m.mes]) { vistos[m.mes] = true; meses.push(m.mes); } });
    meses.sort();
    if (!periodoId) { return meses; }
    var p = db.get("periodos", periodoId);
    if (!p) { return meses; }
    return meses.filter(function (mes) { var fim = D.fimMes(mes + "-01"); return fim >= p.inicio && fim <= p.fim; });
  };
  // Série mensal: de uma unidade (linhas do seed) ou da rede (frequência ponderada por estudantes; registros somados)
  q.serieMensal = function (escolaId, periodoId) {
    var meses = q.mesesComIndicador(periodoId);
    if (escolaId) {
      return q.indicadoresMensais(escolaId).filter(function (m) { return meses.indexOf(m.mes) >= 0; })
        .map(function (m) { return { mes: m.mes, frequencia: m.frequencia, registros_aula: m.registros_aula }; });
    }
    var pesos = {};
    db.select("indicadores_escola").forEach(function (i) { pesos[i.escola_id] = i.estudantes; });
    return meses.map(function (mes) {
      var linhas = db.select("indicadores_escola_mensal", { mes: mes }), est = 0, acum = 0, reg = 0;
      linhas.forEach(function (l) { var p = pesos[l.escola_id] || 0; est += p; acum += l.frequencia * p; reg += l.registros_aula || 0; });
      return { mes: mes, frequencia: est ? arred(acum / est, 1) : 0, registros_aula: reg };
    });
  };
  function mediaFrequencia(serie) { return serie.length ? arred(serie.reduce(function (s, m) { return s + m.frequencia; }, 0) / serie.length, 1) : null; }
  // Indicadores de um recorte (rede ou unidade × ano letivo ou bimestre). Sem bimestre, a frequência é a de referência:
  // rede = q.totaisRede().frequenciaPonderada; unidade = indicadores_escola.frequencia_periodo. Com bimestre, média dos meses.
  q.indicadoresRecorte = function (filtros) {
    filtros = filtros || {};
    var escolaId = filtros.escolaId || null, periodoId = filtros.periodoId || null;
    var serie = q.serieMensal(escolaId, periodoId), periodo = periodoId ? db.get("periodos", periodoId) : null;
    var r;
    if (escolaId) {
      var ind = q.indicadoresEscola(escolaId);
      if (!ind) { return null; }
      r = { escolas: 1, estudantes: ind.estudantes, turmas: ind.turmas, professores: ind.professores, capacidade: ind.capacidade,
        contasVinculadas: ind.contas ? ind.contas.vinculadas : 0, contasAcessaram: ind.contas ? ind.contas.acessaram_periodo : 0,
        frequencia: periodoId ? mediaFrequencia(serie) : ind.frequencia_periodo, diariosEmDiaPct: ind.diarios_em_dia_pct, escola: ind.escola };
    } else {
      var t = q.totaisRede();
      r = { escolas: t.escolas, estudantes: t.estudantes, turmas: t.turmas, professores: t.professores, capacidade: t.capacidade,
        contasVinculadas: t.contasVinculadas, contasAcessaram: t.contasAcessaram, frequencia: periodoId ? mediaFrequencia(serie) : t.frequenciaPonderada, escola: null };
    }
    r.adesaoPct = r.contasVinculadas ? arred(100 * r.contasAcessaram / r.contasVinculadas, 1) : 0;
    r.ocupacaoPct = r.capacidade ? arred(100 * r.estudantes / r.capacidade, 1) : 0;
    r.registros = serie.reduce(function (s, m) { return s + (m.registros_aula || 0); }, 0);
    r.serie = serie; r.meses = serie.map(function (m) { return m.mes; }); r.periodo = periodo;
    r.frequenciaCalculadaDe = periodoId ? "mensal" : (escolaId ? "periodo" : "rede");
    return r;
  };
  // Frequência de cada unidade no recorte (ordem alfabética; quem ordena é a tela, a pedido do usuário)
  q.frequenciaPorEscola = function (periodoId) {
    return q.escolas().map(function (e) {
      var ind = db.get("indicadores_escola", e.id);
      var freq = periodoId ? mediaFrequencia(q.serieMensal(e.id, periodoId)) : (ind ? ind.frequencia_periodo : null);
      return { escola: e, estudantes: ind ? ind.estudantes : 0, frequencia: freq };
    });
  };
  // Unidades com indicadores, contas e total de pendências agregadas (para listas e tabelas da Secretaria)
  q.escolasRede = function () {
    return q.escolas().map(function (e) {
      var ind = q.indicadoresEscola(e.id), pend = ind ? ind.pendencias : {};
      var totalPend = Object.keys(pend).reduce(function (s, k) { return s + (pend[k] || 0); }, 0);
      return Object.assign({}, e, { ind: ind, pendenciasTotal: totalPend, etapas_nomes: e.etapas.map(function (id) { var et = db.get("etapas", id); return et ? et.nome : id; }),
        direcao: e.responsavel_id ? db.get("profissionais", e.responsavel_id) : null, contas: ind ? ind.contas : null });
    });
  };
  // Estudantes por etapa e por turno (agregado de estudantes_por_etapa), da rede ou de uma unidade; ordem das etapas = tabela etapas
  q.estudantesPorEtapaAgrupado = function (escolaId) {
    var linhas = q.estudantesPorEtapa(escolaId), porEtapa = {}, porTurno = {};
    linhas.forEach(function (l) { porEtapa[l.etapa_id] = (porEtapa[l.etapa_id] || 0) + l.estudantes; porTurno[l.turno] = (porTurno[l.turno] || 0) + l.estudantes; });
    var etapas = db.select("etapas").filter(function (e) { return porEtapa[e.id]; }).map(function (e) { return { etapa: e, estudantes: porEtapa[e.id] }; });
    var turnos = ["manha", "tarde", "noite"].filter(function (t) { return porTurno[t]; }).map(function (t) { return { turno: t, estudantes: porTurno[t] }; });
    return { porEtapa: etapas, porTurno: turnos, total: soma(linhas, "estudantes"), linhas: linhas.map(function (l) { return Object.assign({}, l, { etapa: db.get("etapas", l.etapa_id), escola: db.get("escolas", l.escola_id) }); }) };
  };
  q.movimentacoesResumo = function (escolaId) {
    var lista = db.select("movimentacoes", function (m) { return !escolaId || m.escola_origem_id === escolaId || m.escola_destino_id === escolaId; }, { ordenar: "-data" })
      .map(function (m) { return Object.assign({}, m, { origem: m.escola_origem_id ? db.get("escolas", m.escola_origem_id) : null, destino: m.escola_destino_id ? db.get("escolas", m.escola_destino_id) : null }); });
    var porTipo = {};
    lista.forEach(function (m) { porTipo[m.tipo] = (porTipo[m.tipo] || 0) + 1; });
    return { lista: lista, total: lista.length, porTipo: porTipo, aRevisar: lista.filter(function (m) { return m.situacao === "a_revisar"; }).length };
  };
  q.planosAcao = function (escolaId) {
    return db.select("planos_acao", function (p) { return !escolaId || p.escola_id === escolaId; }, { ordenar: "prazo" }).map(function (p) {
      var etapas = db.select("planos_acao_etapas", { plano_id: p.id }, { ordenar: "ordem" });
      return Object.assign({}, p, { escola: p.escola_id ? db.get("escolas", p.escola_id) : null, responsavel: db.get("profissionais", p.responsavel_id), etapas: etapas, feitas: etapas.filter(function (e) { return e.feito; }).length });
    });
  };
  // Chamados de manutenção por situação (na demonstração, só a Horizonte tem registros)
  q.chamadosResumo = function () {
    var lista = db.select("chamados"), porSituacao = {}, escolas = {};
    lista.forEach(function (c) { porSituacao[c.situacao] = (porSituacao[c.situacao] || 0) + 1; escolas[c.escola_id] = true; });
    return { total: lista.length, porSituacao: porSituacao, escolas: Object.keys(escolas).map(function (id) { return db.get("escolas", id); }).filter(Boolean), bloqueados: lista.filter(function (c) { return c.situacao === "bloqueado"; }) };
  };

  /* ---------- Apoio às telas da E6 (Família e Estudante completos) ----------
     Regra da troca de estudante (CTX §8): nada de um estudante aparece quando o outro está selecionado, nem no sino. */
  // A notificação diz respeito a este estudante? A referência decide (atividade → turma; conversa, documento, reunião,
  // autorização e matrícula Academy → estudante; comunicado e evento → rede, escola ou turma). Sem referência: vale para todos.
  q.notificacaoDoEstudante = function (n, estudanteId) {
    if (!n || !n.ref_tabela || !n.ref_id || !estudanteId) { return true; }
    var ref = db.get(n.ref_tabela, n.ref_id);
    if (!ref) { return true; }
    var turma = q.turmaDoEstudante(estudanteId);
    if (n.ref_tabela === 'atividades' || n.ref_tabela === 'avaliacoes' || n.ref_tabela === 'materiais') { return !!turma && ref.turma_id === turma.id; }
    if (n.ref_tabela === 'comunicados' || n.ref_tabela === 'eventos') {
      if (ref.escopo === 'rede') { return true; }
      if (ref.escopo === 'turma') { return !!turma && ref.turma_id === turma.id; }
      return !!turma && ref.escola_id === turma.escola_id;
    }
    if (n.ref_tabela === 'pei_registros') { var mt = db.get('pei_metas', ref.meta_id), pe = mt ? db.get('peis', mt.pei_id) : null; return !!pe && pe.estudante_id === estudanteId; }
    if ('estudante_id' in ref) { return !ref.estudante_id || ref.estudante_id === estudanteId; }
    return true;
  };
  // Conversas do responsável sobre um estudante (canais Professor(a), Coordenação, Secretaria escolar)
  q.conversasDaFamilia = function (responsavelId, estudanteId) {
    return q.conversasDe(function (c) { return c.responsavel_id === responsavelId && c.estudante_id === estudanteId && c.canal !== 'estudante_professor'; });
  };
  // Conversas do estudante com professores das próprias disciplinas (o responsável consulta; a coordenação acompanha)
  q.conversasDoEstudante = function (estudanteId) {
    return q.conversasDe(function (c) { return c.canal === 'estudante_professor' && c.estudante_id === estudanteId; });
  };
  // Professores das disciplinas da turma do estudante: os únicos adultos a quem o estudante pode escrever (CLAUDE.md regra 6)
  q.professoresDoEstudante = function (estudanteId) {
    var turma = q.turmaDoEstudante(estudanteId), mapa = {}, lista = [];
    if (!turma) { return lista; }
    q.disciplinasDaTurma(turma.id).forEach(function (td) {
      if (!td.profissional) { return; }
      if (!mapa[td.profissional_id]) { mapa[td.profissional_id] = { profissional: td.profissional, disciplinas: [], turma: turma }; lista.push(mapa[td.profissional_id]); }
      mapa[td.profissional_id].disciplinas.push(td.disciplina);
    });
    return lista.sort(function (a, b) { return b.disciplinas.length - a.disciplinas.length || (a.profissional.nome < b.profissional.nome ? -1 : 1); });
  };
  // Profissional que atende um canal da família na escola do estudante (professor = regente ou quem leciona mais disciplinas)
  q.profissionalDoCanal = function (canal, estudanteId) {
    var turma = q.turmaDoEstudante(estudanteId);
    if (!turma) { return null; }
    if (canal === 'professor') {
      if (turma.regente_id) { return db.get('profissionais', turma.regente_id); }
      var profs = q.professoresDoEstudante(estudanteId);
      return profs.length ? profs[0].profissional : null;
    }
    var lot = db.um('lotacoes', { escola_id: turma.escola_id, funcao: canal });
    return lot ? db.get('profissionais', lot.profissional_id) : null;
  };

  /* ---------- Apoio às telas da E9a (P1 da rede e da escola, operações) ----------
     Só junções de leitura; nenhum agregado da rede é recalculado. Unidades sempre em ordem alfabética (sem ranking). */
  // Equipe lotada na unidade: profissional + função na lotação + disciplinas e turmas em que leciona
  q.equipeDaEscola = function (escolaId) {
    var turmas = {};
    db.select('turmas', { escola_id: escolaId }).forEach(function (t) { turmas[t.id] = t; });
    return db.select('lotacoes', { escola_id: escolaId }).map(function (l) {
      var p = db.get('profissionais', l.profissional_id);
      if (!p) { return null; }
      var tds = db.select('turma_disciplinas', function (td) { return td.profissional_id === p.id && !!turmas[td.turma_id]; });
      var disc = {}, tur = {};
      tds.forEach(function (td) { var d = db.get('disciplinas', td.disciplina_id); if (d) { disc[d.nome] = true; } tur[td.turma_id] = true; });
      return Object.assign({}, p, { lotacao: l, funcaoLotacao: l.funcao, disciplinas: Object.keys(disc).sort(), turmasQtd: Object.keys(tur).length });
    }).filter(Boolean).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR', { numeric: true }); });
  };
  // Alocação por unidade: professores do agregado (indicadores_escola) + lotações nominais de gestão e apoio por função
  q.equipeRede = function () {
    return q.escolasRede().map(function (e) {
      var porFuncao = {};
      db.select('lotacoes', { escola_id: e.id }).forEach(function (l) { if (l.funcao !== 'professor') { porFuncao[l.funcao] = (porFuncao[l.funcao] || 0) + 1; } });
      var prof = e.ind ? e.ind.professores : 0, est = e.ind ? e.ind.estudantes : 0;
      return { escola: e, professores: prof, estudantes: est, turmas: e.ind ? e.ind.turmas : 0, porFuncao: porFuncao, estudantesPorProfessor: prof ? arred(est / prof, 1) : null };
    });
  };
  q.chamado = function (id) {
    var c = db.get('chamados', id);
    return c ? Object.assign({}, c, { responsavel: db.get('profissionais', c.responsavel_id), historico: db.select('chamados_historico', { chamado_id: c.id }, { ordenar: 'em' }), atrasado: c.situacao !== 'concluido' && c.prazo < D.HOJE }) : null;
  };
  q.chamadosDaEscola = function (escolaId) {
    return db.select('chamados', { escola_id: escolaId }, { ordenar: '-aberto_em' }).map(function (c) { return q.chamado(c.id); });
  };
  // Rotas da unidade com os avisos publicados (mais recente primeiro). Só texto: pontos de referência, nunca posição.
  q.rotasDaEscola = function (escolaId) {
    return db.select('rotas', { escola_id: escolaId }, { ordenar: 'nome' }).map(function (r) {
      return Object.assign({}, r, { avisos: db.select('avisos_transporte', { rota_id: r.id }, { ordenar: '-data' }) });
    });
  };
  q.avisosTransporteDaEscola = function (escolaId) {
    var rotas = porId(db.select('rotas', { escola_id: escolaId }));
    return db.select('avisos_transporte', function (a) { return !!rotas[a.rota_id]; }).map(function (a) { return Object.assign({}, a, { rota: rotas[a.rota_id] }); })
      .sort(function (a, b) { return a.data < b.data ? 1 : (a.data > b.data ? -1 : (a.id < b.id ? 1 : -1)); });
  };
  q.justificativasDaEscola = function (escolaId) {
    var est = porId(q.estudantesDaEscola(escolaId));
    return db.select('justificativas', function (j) { return !!est[j.estudante_id]; }, { ordenar: '-data' }).map(function (j) {
      return Object.assign({}, j, { estudante: est[j.estudante_id], responsavel: db.get('responsaveis', j.responsavel_id) });
    });
  };
  q.autorizacoesDaEscola = function (escolaId) {
    var est = porId(q.estudantesDaEscola(escolaId));
    return db.select('autorizacoes', function (a) { return !!est[a.estudante_id]; }).map(function (a) {
      return Object.assign({}, a, { estudante: est[a.estudante_id], responsavel: db.get('responsaveis', a.responsavel_id), evento: db.get('eventos', a.evento_id) });
    }).sort(function (a, b) { var ia = a.evento ? a.evento.inicio : '', ib = b.evento ? b.evento.inicio : ''; return ia < ib ? -1 : (ia > ib ? 1 : 0); });
  };
  q.albunsDaEscola = function (escolaId) {
    return db.select('galeria_albuns', { escola_id: escolaId }).map(function (a) {
      return Object.assign({}, a, { turma: a.turma_id ? db.get('turmas', a.turma_id) : null, evento: a.evento_id ? db.get('eventos', a.evento_id) : null });
    });
  };
  q.reservasDaEscola = function (escolaId) {
    var salas = porId(db.select('salas', { escola_id: escolaId }));
    return db.select('reservas_espacos', function (r) { return !!salas[r.sala_id]; }, { ordenar: 'data' }).map(function (r) {
      return Object.assign({}, r, { sala: salas[r.sala_id], profissional: db.get('profissionais', r.profissional_id) });
    });
  };
  // Comunicados da Secretaria: os de escopo rede e os que a gestão da rede publicou para uma unidade. Sem leitura
  // nominal: a rede vê o alcance e a contagem de confirmações, nunca quem leu.
  q.comunicadosDaRede = function () {
    return db.select('comunicados', function (c) { var a = db.get('profissionais', c.autor_id); return c.escopo === 'rede' || (!!a && a.funcao === 'gestao_rede'); }, { ordenar: '-publicado_em' }).map(function (c) {
      return Object.assign({}, c, { autor: db.get('profissionais', c.autor_id), escola: c.escola_id ? db.get('escolas', c.escola_id) : null, agendado: !!c.agendado_para && c.agendado_para > D.AGORA,
        confirmadas: db.count('leituras_comunicado', function (l) { return l.comunicado_id === c.id && !!l.confirmado; }) });
    });
  };
  // Serviços por unidade (S8): a Horizonte tem registro operacional completo; a Mirante, só o cardápio; as demais ficam "sem registro".
  q.servicosRede = function () {
    return q.escolas().map(function (e) {
      var cards = db.select('cardapios', { escola_id: e.id }), rotas = db.select('rotas', { escola_id: e.id }), cham = db.select('chamados', { escola_id: e.id }), estq = q.estoqueMerenda(e.id);
      return { escola: e, temRegistro: !!(cards.length || rotas.length || cham.length || estq.itens.length),
        cardapios: cards.length, cardapiosPublicados: cards.filter(function (c) { return c.situacao === 'publicado'; }).length,
        rotas: rotas.length, rotasAlteradas: rotas.filter(function (r) { return r.situacao !== 'normal'; }).length, estudantesTransporte: soma(rotas, 'estudantes_atendidos'),
        chamados: cham.length, chamadosAbertos: cham.filter(function (c) { return c.situacao !== 'concluido'; }).length, chamadosBloqueados: cham.filter(function (c) { return c.situacao === 'bloqueado'; }).length,
        estoqueItens: estq.itens.length, estoqueAbaixo: estq.abaixo };
    });
  };

  /* ---------- Apoio às telas da E9b (P1 de professor, família e estudante) ----------
     Família: tudo por (responsável, estudante selecionado) com vínculo autorizado; nada de um estudante aparece no outro.
     Estudante: só os próprios registros. Listas de turma sempre em ordem alfabética (sem ranking). */
  // Avaliações de uma turma com o andamento do lançamento (quantas notas de quantos estudantes); mais recentes primeiro
  q.avaliacoesDaTurma = function (turmaId) {
    var total = db.count('matriculas', { turma_id: turmaId, situacao: 'ativa' });
    return db.select('avaliacoes', { turma_id: turmaId }, { ordenar: ['-data', 'titulo'] }).map(function (a) {
      return Object.assign({}, a, { disciplina: db.get('disciplinas', a.disciplina_id), periodo: db.get('periodos', a.periodo_id), lancadas: db.count('notas', { avaliacao_id: a.id }), estudantes: total, aplicada: a.data <= D.HOJE });
    });
  };
  // Estudantes da turma da avaliação, em ordem alfabética, com a nota lançada (ou null)
  q.notasDaAvaliacao = function (avaliacaoId) {
    var a = db.get('avaliacoes', avaliacaoId);
    if (!a) { return []; }
    var notas = porId(db.select('notas', { avaliacao_id: avaliacaoId }), 'estudante_id');
    return q.estudantesDaTurma(a.turma_id).map(function (e) { return { estudante: e, nota: notas[e.id] || null }; });
  };
  // Avaliações do próprio estudante: as publicadas (com a nota dele, se lançada) e as próximas da turma (só data e componente)
  q.avaliacoesDoEstudante = function (estudanteId) {
    var turma = q.turmaDoEstudante(estudanteId);
    if (!turma) { return { publicadas: [], proximas: [], periodos: [] }; }
    var minhas = porId(db.select('notas', { estudante_id: estudanteId }), 'avaliacao_id');
    var todas = db.select('avaliacoes', { turma_id: turma.id }).map(function (a) { return Object.assign({}, a, { disciplina: db.get('disciplinas', a.disciplina_id), periodo: db.get('periodos', a.periodo_id), nota: minhas[a.id] || null }); });
    return {
      publicadas: todas.filter(function (a) { return a.publicada_familia; }).sort(function (a, b) { return a.data < b.data ? 1 : -1; }),
      proximas: todas.filter(function (a) { return a.data >= D.HOJE; }).sort(function (a, b) { return a.data < b.data ? -1 : 1; }),
      periodos: db.select('periodos', null, { ordenar: 'ordem' })
    };
  };
  // Rota de transporte do estudante, com os avisos que a Gestão registrou para ela (mais recente primeiro). Só texto:
  // pontos de referência e horários; nunca posição, e nunca a lista de quem usa a rota (CLAUDE.md regra 6).
  q.rotaDoEstudante = function (estudanteId) {
    var e = db.get('estudantes', estudanteId), r = e && e.rota_id ? db.get('rotas', e.rota_id) : null;
    if (!r) { return null; }
    return Object.assign({}, r, { escola: db.get('escolas', r.escola_id), avisos: db.select('avisos_transporte', { rota_id: r.id }).sort(function (a, b) { return a.data < b.data ? 1 : (a.data > b.data ? -1 : (a.id < b.id ? 1 : -1)); }) });
  };
  q.solicitacoesDaFamilia = function (responsavelId, estudanteId) {
    if (!q.vinculoAutorizado(responsavelId, estudanteId)) { return []; }
    return db.select('solicitacoes_documentos', { responsavel_id: responsavelId, estudante_id: estudanteId }, { ordenar: '-aberta_em' });
  };
  q.justificativasDaFamilia = function (responsavelId, estudanteId) {
    if (!q.vinculoAutorizado(responsavelId, estudanteId)) { return []; }
    return db.select('justificativas', { responsavel_id: responsavelId, estudante_id: estudanteId }, { ordenar: '-data' });
  };
  q.autorizacoesDaFamilia = function (responsavelId, estudanteId) {
    if (!q.vinculoAutorizado(responsavelId, estudanteId)) { return []; }
    return db.select('autorizacoes', { responsavel_id: responsavelId, estudante_id: estudanteId }).map(function (a) {
      var ev = db.get('eventos', a.evento_id);
      return Object.assign({}, a, { evento: ev, passado: !!ev && D.soData(ev.inicio) < D.HOJE });
    }).sort(function (a, b) { var ia = a.evento ? a.evento.inicio : '', ib = b.evento ? b.evento.inicio : ''; return ia < ib ? 1 : (ia > ib ? -1 : 0); });
  };
  // Álbuns que a família do estudante pode ver: só os publicados, da escola dele ou da turma dele
  q.albunsDaFamilia = function (responsavelId, estudanteId) {
    var turma = q.vinculoAutorizado(responsavelId, estudanteId) ? q.turmaDoEstudante(estudanteId) : null;
    if (!turma) { return []; }
    return q.albunsDaEscola(turma.escola_id).filter(function (a) { return a.situacao === 'publicado' && (a.publico === 'escola' || a.turma_id === turma.id); });
  };
  q.preferenciasNotificacao = function (responsavelId) { return db.select('preferencias_notificacao', { responsavel_id: responsavelId }); };
  q.bibliotecaDaEscola = function (escolaId) { return db.select('biblioteca_itens', { escola_id: escolaId }, { ordenar: 'titulo' }); };
  // Portfólio privado do estudante: itens próprios, com a origem resolvida (atividade da escola ou curso da Academy)
  q.portfolioDoEstudante = function (estudanteId) {
    return db.select('portfolio_itens', { estudante_id: estudanteId }, { ordenar: '-data' }).map(function (it) {
      var atividade = it.origem === 'atividade' ? db.get('atividades', it.ref_id) : null;
      var mat = it.origem === 'academy' ? db.get('academy_matriculas', it.ref_id) : null;
      return Object.assign({}, it, { atividade: atividade, disciplina: atividade ? db.get('disciplinas', atividade.disciplina_id) : null, curso: mat ? db.get('academy_cursos', mat.curso_id) : null });
    });
  };
  /* ---------- Inclusão, camada 1 (E11a; CTX §22): acessibilidade de quem usa ---------- */
  // Preferências de acessibilidade de uma pessoa (uma linha por persona). Só dizem o que está ligado, nunca o porquê.
  q.preferenciasAcessibilidade = function (pessoaId) { return db.um('preferencias_acessibilidade', { pessoa_id: pessoaId }); };
  q.cartoesComunicacao = function () { return db.select('cartoes_comunicacao', null, { ordenar: 'ordem' }); };
  // Mudanças de rotina da turma do estudante entre duas datas (inclusive), da mais próxima para a mais distante
  q.mudancasDeRotina = function (estudanteId, de, ate) {
    var turma = q.turmaDoEstudante(estudanteId);
    if (!turma) { return []; }
    return db.select('mudancas_rotina', function (m) { return m.turma_id === turma.id && m.data >= de && (!ate || m.data <= ate); }, { ordenar: 'data' });
  };
  // Pictograma (Material Symbols) de cada componente curricular; o rótulo em texto vai sempre junto
  var ICONE_DISCIPLINA = { lp: 'menu_book', mat: 'calculate', cie: 'science', his: 'history_edu', geo: 'public', art: 'palette', edf: 'sports_soccer', ing: 'translate', bio: 'eco', fis: 'bolt', qui: 'science' };
  q.iconeDaDisciplina = function (disciplinaId) { return ICONE_DISCIPLINA[disciplinaId] || 'school'; };
  // Rotina visual do dia: a grade real da turma em sequência, com o recreio e as mudanças avisadas já aplicadas.
  // Cada item: { tipo: 'aula'|'recreio'|'mudanca', inicio, fim, rotulo, icone, mudou, nota }.
  q.rotinaDoDia = function (estudanteId, data) {
    var turma = q.turmaDoEstudante(estudanteId), dia = data || D.HOJE;
    if (!turma) { return null; }
    var mudancas = db.select('mudancas_rotina', { turma_id: turma.id, data: dia });
    var aulas = q.horariosDoDia(turma.id, dia).map(function (hr) {
      return { tipo: 'aula', ordem: hr.ordem, inicio: hr.inicio, fim: hr.fim, rotulo: hr.disciplina ? hr.disciplina.nome : 'Aula', icone: q.iconeDaDisciplina(hr.disciplina_id), mudou: false, nota: '' };
    });
    function daOrdem(o) { return aulas.filter(function (a) { return a.ordem === o; })[0]; }
    mudancas.forEach(function (m) {
      if (m.tipo === 'horario' && m.troca) {
        var a = daOrdem(m.troca[0]), b = daOrdem(m.troca[1]);
        if (a && b) {
          var ra = a.rotulo, ia = a.icone;
          a.rotulo = b.rotulo; a.icone = b.icone; b.rotulo = ra; b.icone = ia;
          a.mudou = b.mudou = true; a.nota = b.nota = 'Mudou de horário';
        }
      }
      if (m.tipo === 'substituicao' && m.ordens) {
        m.ordens.forEach(function (o) { var x = daOrdem(o); if (x) { x.mudou = true; x.nota = 'Com outro(a) professor(a)'; } });
      }
    });
    var itens = [];
    aulas.forEach(function (a, i) {
      if (i > 0 && aulas[i - 1].fim < a.inicio) { itens.push({ tipo: 'recreio', inicio: aulas[i - 1].fim, fim: a.inicio, rotulo: 'Recreio', icone: 'restaurant', mudou: false, nota: '' }); }
      itens.push(a);
    });
    mudancas.forEach(function (m) {
      if (m.tipo !== 'passeio' && m.tipo !== 'evento') { return; }
      if (!m.inicio || !m.fim) { return; }
      var pos = -1;
      itens = itens.filter(function (it, i) { var dentro = it.inicio >= m.inicio && it.fim <= m.fim; if (dentro && pos < 0) { pos = i; } return !dentro; });
      itens.splice(pos < 0 ? itens.length : pos, 0, { tipo: 'mudanca', inicio: m.inicio, fim: m.fim, rotulo: m.rotulo || 'Atividade diferente', icone: m.icone, mudou: true, nota: 'Diferente do costume' });
    });
    return { turma: turma, data: dia, letivo: itens.length > 0, itens: itens, mudancas: mudancas };
  };
  // "Agora" e "depois" de uma rotina, para um horário 'HH:MM' (o relógio da demonstração é datas.AGORA)
  q.agoraDepois = function (rotina, hhmm) {
    var itens = rotina ? rotina.itens : [], iAgora = -1, i;
    for (i = 0; i < itens.length; i++) { if (itens[i].inicio <= hhmm && hhmm < itens[i].fim) { iAgora = i; break; } }
    var iDepois = iAgora >= 0 ? iAgora + 1 : -1;
    if (iAgora < 0) { for (i = 0; i < itens.length; i++) { if (itens[i].inicio > hhmm) { iDepois = i; break; } } }
    return { agora: iAgora >= 0 ? itens[iAgora] : null, depois: iDepois >= 0 && iDepois < itens.length ? itens[iDepois] : null, indiceAgora: iAgora, indiceDepois: iDepois, acabou: itens.length > 0 && hhmm >= itens[itens.length - 1].fim };
  };
  // Quem recebe na Gestão o que a família envia: secretaria escolar da unidade e direção (sem repetir)
  q.destinatariosSecretaria = function (escolaId) {
    var lot = db.um('lotacoes', { escola_id: escolaId, funcao: 'secretaria_escolar' }), e = db.get('escolas', escolaId);
    return [lot ? lot.profissional_id : null, e ? e.responsavel_id : null].filter(function (id, i, a) { return !!id && a.indexOf(id) === i; });
  };
  /* ---------- E11b: inclusão, a escola organizando o apoio (PLANO §3.10; MD §3.9; CTX §22) ----------
     Quem pode ver é decidido pela view (Gestão, professor da turma, família do estudante). Estas consultas nunca entram
     em listas de turma, chamada ou diário: só as telas de inclusão as chamam. Nada aqui diz por que há apoio. */
  var ORDEM_PEI = { vigente: 0, em_revisao: 1, em_elaboracao: 2 };
  q.temPlanoDeApoio = function (estudanteId) { var e = db.get('estudantes', estudanteId); return !!(e && e.necessita_apoio); };
  q.apoiosDoEstudante = function (estudanteId) { return db.select('apoios_estudante', { estudante_id: estudanteId }); };
  q.atendimentosAeeDoEstudante = function (estudanteId) {
    return db.select('atendimentos_aee', { estudante_id: estudanteId }).map(function (a) {
      return Object.assign({}, a, { profissional: db.get('profissionais', a.profissional_id), sala: db.get('salas', a.sala_id) });
    }).sort(function (a, b) { return a.dia_semana - b.dia_semana || (a.inicio < b.inicio ? -1 : 1); });
  };
  // PEI de um estudante, com metas (na ordem do plano) e registros de evolução (do mais novo para o mais antigo)
  q.peiDoEstudante = function (estudanteId) {
    var pei = db.um('peis', { estudante_id: estudanteId });
    if (!pei) { return null; }
    var metas = db.select('pei_metas', { pei_id: pei.id }).slice().sort(function (a, b) { return (a.ordem || 0) - (b.ordem || 0); }).map(function (m) {
      var regs = db.select('pei_registros', { meta_id: m.id }).map(function (r, i) { return Object.assign({}, r, { autor: db.get('profissionais', r.autor_id), _i: i }); })
        .sort(function (a, b) { return a.data === b.data ? b._i - a._i : (a.data < b.data ? 1 : -1); });
      return Object.assign({}, m, { registros: regs, ultimo: regs[0] || null });
    });
    var tb = q.turmaDoEstudante(estudanteId);
    return Object.assign({}, pei, { estudante: db.get('estudantes', estudanteId), turma: tb ? q.turma(tb.id) : null, periodo: db.get('periodos', pei.periodo_id), aee: db.get('profissionais', pei.profissional_aee_id),
      metas: metas, detalhado: metas.length > 0, apoios: q.apoiosDoEstudante(estudanteId), atendimentos: q.atendimentosAeeDoEstudante(estudanteId),
      registros: metas.reduce(function (s, m) { return s + m.registros.length; }, 0) });
  };
  q.pei = function (peiId) { var p = db.get('peis', peiId); return p ? q.peiDoEstudante(p.estudante_id) : null; };
  // Estudantes da turma com plano de apoio: orientações práticas e PEI (para o professor da turma; nunca para a chamada)
  q.apoiosDaTurma = function (turmaId) {
    return q.estudantesDaTurma(turmaId).filter(function (e) { return !!e.necessita_apoio; }).map(function (e) {
      return { estudante: e, apoios: q.apoiosDoEstudante(e.id), pei: q.peiDoEstudante(e.id) };
    });
  };
  // Planos de apoio da unidade (Gestão): vigentes primeiro, depois por nome
  q.peisDaEscola = function (escolaId) {
    return db.select('peis').map(function (p) { return q.peiDoEstudante(p.estudante_id); })
      .filter(function (p) { return p && p.turma && p.turma.escola_id === escolaId; })
      .sort(function (a, b) { return (ORDEM_PEI[a.situacao] - ORDEM_PEI[b.situacao]) || a.estudante.nome.localeCompare(b.estudante.nome, 'pt-BR', { numeric: true }); });
  };
  q.agendaAee = function (escolaId) {
    return db.select('atendimentos_aee').map(function (a) {
      var sala = db.get('salas', a.sala_id);
      if (!sala || sala.escola_id !== escolaId) { return null; }
      var tb = q.turmaDoEstudante(a.estudante_id);
      return Object.assign({}, a, { estudante: db.get('estudantes', a.estudante_id), turma: tb ? db.get('turmas', tb.id) : null, profissional: db.get('profissionais', a.profissional_id), sala: sala });
    }).filter(Boolean).sort(function (a, b) { return a.dia_semana - b.dia_semana || (a.inicio < b.inicio ? -1 : (a.inicio > b.inicio ? 1 : 0)); });
  };
  // Contagens da unidade, sem nomes (atalhos do dashboard da Gestão e painel da Secretaria)
  q.inclusaoEscola = function (escolaId) {
    var peis = q.peisDaEscola(escolaId), ids = {};
    peis.forEach(function (p) { ids[p.estudante_id] = true; });
    function conta(s) { return peis.filter(function (p) { return p.situacao === s; }).length; }
    var atual = D.periodoAtual();
    return { comPlano: q.estudantesDaEscola(escolaId).filter(function (e) { return !!e.necessita_apoio; }).length, peis: peis.length,
      vigentes: conta('vigente'), emElaboracao: conta('em_elaboracao'), emRevisao: conta('em_revisao'),
      emAee: db.select('atendimentos_aee').map(function (a) { return a.estudante_id; }).filter(function (id, i, a) { return ids[id] && a.indexOf(id) === i; }).length,
      registrosPeriodo: db.select('pei_registros', function (r) { var m = db.get('pei_metas', r.meta_id), p = m ? db.get('peis', m.pei_id) : null; return !!p && ids[p.estudante_id] && (!atual || (r.data >= atual.inicio && r.data <= atual.fim)); }).length,
      versoesAdaptadas: db.select('adaptacoes', function (a) { return a.ref_tabela === 'atividades' && ids[a.estudante_id]; }).length,
      diario: db.select('diario_casa_escola', function (r) { return ids[r.estudante_id]; }).length };
  };
  // Diário casa–escola de um estudante: os dois lados, do mais novo para o mais antigo
  q.diarioCasaEscola = function (estudanteId) {
    return db.select('diario_casa_escola', { estudante_id: estudanteId }).map(function (r, i) {
      var autor = r.autor_tipo === 'familia' ? db.get('responsaveis', r.autor_id) : db.get('profissionais', r.autor_id);
      return Object.assign({}, r, { autor: autor, _i: i });
    }).sort(function (a, b) { return a.data === b.data ? b._i - a._i : (a.data < b.data ? 1 : -1); });
  };
  // Adaptação de uma atividade ou avaliação para UM estudante. Sem estudante, não devolve nada: ninguém "descobre" que existe.
  q.adaptacaoPara = function (refTabela, refId, estudanteId) {
    if (!estudanteId) { return null; }
    return db.um('adaptacoes', { ref_tabela: refTabela, ref_id: refId, estudante_id: estudanteId });
  };
  // Para quem publicou (professor) ou coordena (Gestão): as adaptações de um item, com o estudante
  q.adaptacoesDe = function (refTabela, refId) {
    return db.select('adaptacoes', { ref_tabela: refTabela, ref_id: refId }).map(function (a) { return Object.assign({}, a, { estudante: db.get('estudantes', a.estudante_id) }); });
  };
  // Rede: uma linha de agregados por escola, em ordem alfabética (sem classificação), e os totais
  q.inclusaoRede = function () {
    var linhas = db.select('indicadores_inclusao_escola').map(function (i) {
      var e = db.get('escolas', i.escola_id), ind = db.get('indicadores_escola', i.escola_id);
      return e ? Object.assign({}, i, { escola: e, estudantes: ind ? ind.estudantes : 0, pct: ind && ind.estudantes ? arred(100 * i.estudantes_plano_apoio / ind.estudantes, 1) : null }) : null;
    }).filter(Boolean).sort(function (a, b) { return a.escola.nome_curto.localeCompare(b.escola.nome_curto, 'pt-BR'); });
    var porTipo = {}, itens = {};
    linhas.forEach(function (l) {
      Object.keys(l.por_tipo_apoio || {}).forEach(function (c) { porTipo[c] = (porTipo[c] || 0) + l.por_tipo_apoio[c]; });
      Object.keys(l.acessibilidade || {}).forEach(function (k) { itens[k] = itens[k] || { tem: 0, falta: 0 }; itens[k][l.acessibilidade[k] === 'tem' ? 'tem' : 'falta']++; });
    });
    var estudantes = soma(linhas, 'estudantes'), comPlano = soma(linhas, 'estudantes_plano_apoio');
    return { escolas: linhas, porTipo: porTipo, acessibilidade: itens,
      totais: { escolas: linhas.length, estudantes: estudantes, comPlano: comPlano, pct: estudantes ? arred(100 * comPlano / estudantes, 1) : null, emAee: soma(linhas, 'estudantes_aee'),
        salasRecursos: soma(linhas, 'salas_recursos'), escolasComSala: linhas.filter(function (l) { return l.salas_recursos > 0; }).length, profissionaisApoio: soma(linhas, 'profissionais_apoio'),
        interpretes: soma(linhas, 'interpretes_libras'), vagasTransporte: soma(linhas, 'vagas_transporte_adaptado') } };
  };
})(window.BFCO);
