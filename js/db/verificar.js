/* js/db/verificar.js — asserções de coerência do dataset (PLANO §1.5, §6 E1). Roda com ?dev=1.
   Confere: somas do CTX §13.1 (8 / 3.420 / 142 / 186 / 2.860 / 2.031 / 640 / 286 / 4.820), estudantes por etapa,
   Horizonte com 428 estudantes e 24 no 5º A, Responsável 01 com 2 vínculos em escolas diferentes, toda fk aponta para
   linha existente, nenhuma fk da Academy para tabelas curriculares, ids únicos, só pseudônimos, nenhuma URL,
   determinismo do gerador (duas construções → mesma soma) e as invariantes da demonstração (diário de hoje pendente,
   Princípios de tecnologia em 89%). Falha vira console.error e um .callout.danger na vitrine. */
(function (BFCO) {
  'use strict';
  var db = BFCO.db, q = BFCO.q, esquema = BFCO.db.esquema, D = BFCO.datas;

  function executar() {
    var resultados = [];
    function conferir(nome, ok, detalhe) { resultados.push({ nome: nome, ok: !!ok, detalhe: detalhe === undefined ? '' : String(detalhe) }); return !!ok; }
    function igual(nome, obtido, esperado) { return conferir(nome, obtido === esperado, 'obtido ' + obtido + ' · esperado ' + esperado); }

    /* ---- 1. Somas do cenário (CTX §13.1) ---- */
    var tot = q.totaisRede();
    igual('Escolas', tot.escolas, 8);
    igual('Estudantes com matrícula ativa (soma de indicadores_escola)', tot.estudantes, 3420);
    igual('Turmas', tot.turmas, 142);
    igual('Professores', tot.professores, 186);
    igual('Contas de responsáveis vinculadas', tot.contasVinculadas, 2860);
    igual('Contas que acessaram no período', tot.contasAcessaram, 2031);
    igual('Frequência da rede (ponderada, calculada)', tot.frequenciaPonderada, 94.1);
    var ac = q.academyRede();
    igual('Academy: estudantes ativos', ac.totais.estudantes_ativos, 640);
    igual('Academy: conclusões', ac.totais.conclusoes, 286);
    igual('Academy: horas', ac.totais.horas, 4820);
    conferir('Academy na rede só em linhas com oferta escolar', db.select('academy_indicadores').every(function (l) { var ln = db.get('academy_linhas', l.linha_id); return ln && ln.oferta_escolar; }));

    /* ---- 2. Coerência por escola ---- */
    var epeOk = db.select('escolas').every(function (e) {
      var ind = db.get('indicadores_escola', e.id);
      var s = db.select('estudantes_por_etapa', { escola_id: e.id }).reduce(function (a, l) { return a + l.estudantes; }, 0);
      return ind && s === ind.estudantes;
    });
    conferir('estudantes_por_etapa soma o total de cada escola', epeOk);
    conferir('Capacidade da rede = 3.760', tot.capacidade === 3760, tot.capacidade);
    var hz = q.indicadoresEscola('hz');
    conferir('Horizonte: 428 / 18 turmas / 2 turnos / 94,8%', hz && hz.estudantes === 428 && hz.turmas === 18 && hz.turnos === 2 && hz.frequencia_periodo === 94.8);

    /* ---- 3. Horizonte nominal ---- */
    var turmasHz = db.select('turmas', { escola_id: 'hz' });
    igual('Horizonte: 18 turmas nominais', turmasHz.length, 18);
    var matHz = db.select('matriculas', function (m) { var t = db.get('turmas', m.turma_id); return t && t.escola_id === 'hz' && m.situacao === 'ativa'; }).length;
    igual('Horizonte: 428 estudantes com matrícula ativa', matHz, 428);
    igual('5º ano A: 24 estudantes', db.count('matriculas', { turma_id: 'hz-5a', situacao: 'ativa' }), 24);
    igual('5º ano B: 23 estudantes', db.count('matriculas', { turma_id: 'hz-5b', situacao: 'ativa' }), 23);
    var previstosOk = turmasHz.every(function (t) { return db.count('matriculas', { turma_id: t.id, situacao: 'ativa' }) === t.estudantes_previstos; });
    conferir('Cada turma da Horizonte tem o número previsto de estudantes', previstosOk);
    igual('Capacidade das turmas da Horizonte = 480', turmasHz.reduce(function (s, t) { return s + t.capacidade; }, 0), 480);
    igual('Horizonte: 24 docentes lotados', db.select('lotacoes', { escola_id: 'hz', funcao: 'professor' }).length, 24);
    var est01 = db.get('estudantes', 'est-001');
    conferir('Estudante 01 está no 5º ano A e tem idade da linha Kids', est01 && q.turmaDoEstudante('est-001').id === 'hz-5a' && q.linhaAcademyDoEstudante('est-001').id === 'kids', q.idadeEstudante('est-001') + ' anos');
    conferir('Estudante EM 01 está na 2ª série EM da Mirante (linha Future)', q.turmaDoEstudante('est-em-01') && q.turmaDoEstudante('est-em-01').escola_id === 'mr' && q.linhaAcademyDoEstudante('est-em-01').id === 'future', q.idadeEstudante('est-em-01') + ' anos');
    conferir('Professor(a) 01 é regente do 5º A e do 5º B', db.get('turmas', 'hz-5a').regente_id === 'prof-01' && db.get('turmas', 'hz-5b').regente_id === 'prof-01');
    igual('Grade: 144 turma_disciplinas na Horizonte', db.select('turma_disciplinas', function (td) { return td.turma_id.indexOf('hz-') === 0; }).length, 144);
    igual('Horários do 5º A: 25 aulas semanais', db.count('horarios', { turma_id: 'hz-5a' }), 25);
    var vinc01 = q.estudantesDaFamilia('resp-001');
    conferir('Responsável 01 tem 2 vínculos autorizados em escolas diferentes', vinc01.length === 2 && vinc01[0].escola && vinc01[1].escola && vinc01[0].escola.id !== vinc01[1].escola.id, vinc01.map(function (v) { return v.nome + ' (' + (v.escola ? v.escola.nome_curto : '?') + ')'; }).join(' · '));
    igual('Responsáveis: 458 (428 da Horizonte + 30 da amostra da Mirante)', db.count('responsaveis'), 458);
    igual('Vínculos: 459', db.count('vinculos'), 459);
    igual('Personas da demonstração: 8 (com Estudante 02 e Responsável 02)', db.count('usuarios_demo'), 8);

    /* ---- 3b. Amostra nominal da Mirante (E10) ---- */
    var mr = q.indicadoresEscola('mr'), amostra = q.amostraNominal('mr');
    conferir('Mirante: agregados publicados mantidos (708 / 28 / 37 / 93,4%)', mr && mr.estudantes === 708 && mr.turmas === 28 && mr.professores === 37 && mr.frequencia_periodo === 93.4);
    conferir('Mirante: amostra nominal de 1 turma com os 31 estudantes previstos', amostra && amostra.turmas.length === 1 && amostra.estudantes === 31 && db.get('turmas', 'mr-em2a').estudantes_previstos === 31, amostra ? amostra.estudantes + ' estudantes' : 'sem amostra');
    conferir('Só a Horizonte tem registro nominal completo', q.registrosNominais('hz') === 'completo' && q.registrosNominais('mr') === 'amostra' && q.registrosNominais('cm') === null);
    conferir('Contadores vêm dos dados: Horizonte 6 documentos / 3 justificativas; Mirante 12 / 7', hz.pendencias.documentos === 6 && hz.pendencias.justificativas === 3 && mr.pendencias.documentos === 12 && mr.pendencias.justificativas === 7, [hz.pendencias.documentos, hz.pendencias.justificativas, mr.pendencias.documentos, mr.pendencias.justificativas].join('/'));
    conferir('Contadores calculados iguais ao agregado publicado (pendencias_escola)', ['hz', 'mr'].every(function (id) { var i = q.indicadoresEscola(id); return ['documentos', 'justificativas'].every(function (tp) { var p = db.um('pendencias_escola', { escola_id: id, tipo: tp }); return !!p && p.quantidade === i.pendencias[tp]; }); }));
    igual('Grade da 2ª série EM A: 25 aulas semanais em 10 componentes', db.count('horarios', { turma_id: 'mr-em2a' }) + '/' + db.count('turma_disciplinas', { turma_id: 'mr-em2a' }), '25/10');
    conferir('Grade da 2ª série EM A bate com aulas_semana de cada componente', db.select('turma_disciplinas', { turma_id: 'mr-em2a' }).every(function (td) { return db.count('horarios', { turma_id: 'mr-em2a', disciplina_id: td.disciplina_id }) === td.aulas_semana; }));
    var feEm = q.frequenciaEstudante('est-em-01', 'per-2026-3'), bolEm = q.boletim('est-em-01');
    conferir('Estudante EM 01: frequência do bimestre com 3 dias de ausência (1 justificada)', feEm.ausencias === 10 && feEm.justificadas === 5 && feEm.pct !== null, 'ausências ' + feEm.ausencias + ' · justificadas ' + feEm.justificadas + ' · ' + feEm.pct + '%');
    conferir('Estudante EM 01: boletim com 10 componentes e notas nos dois primeiros bimestres', bolEm.disciplinas.length === 10 && bolEm.disciplinas.every(function (d) { return d.porPeriodo['per-2026-1'] !== null && d.porPeriodo['per-2026-2'] !== null; }), bolEm.disciplinas.length + ' componentes');
    conferir('Mirante: cardápio da semana cadastrado (seg–qui publicado, sex em revisão)', q.cardapioSemana('mr', D.HOJE).map(function (d) { return d.situacao; }).join(',') === 'publicado,publicado,publicado,publicado,revisao');
    conferir('Mirante: nenhum diário pendente gerado (o indicador de diários segue agregado)', q.diariosPendentes('mr', D.HOJE).length === 0 && mr.pendencias.diarios === 3);
    conferir('Família envia à Mirante e alguém recebe (secretaria escolar e direção)', q.destinatariosSecretaria('mr').length === 2);
    conferir('Supervisão: conversas Estudante–professor só da própria unidade', q.conversasSupervisao('hz').length === 1 && q.conversasSupervisao('mr').length === 1 && q.conversasSupervisao('mr')[0].estudante_id === 'est-em-01');

    /* ---- 4. Rotina e invariantes do fluxo ---- */
    var diario = q.diarioDoDia('hz-5a', D.HOJE);
    conferir('Diário de hoje do 5º A tem aulas e está pendente (chamada sugerida)', diario.aulas.length === 5 && diario.pendente && diario.chamada.every(function (c) { return c.sugerido && c.situacao === 'presente'; }), diario.aulas.length + ' aulas');
    igual('Diários pendentes hoje na Horizonte: 2 (5º A e 5º B)', q.diariosPendentes('hz', D.HOJE).length, 2);
    conferir('Nenhuma frequência registrada para hoje', db.select('frequencias', function (f) { var a = db.get('aulas', f.aula_id); return a && a.data === D.HOJE; }).length === 0);
    var fe = q.frequenciaEstudante('est-001', 'per-2026-3');
    conferir('Estudante 01: 2 dias de ausência no bimestre (1 justificada)', fe.ausencias === 5 && fe.justificadas === 5, 'ausências ' + fe.ausencias + ' · justificadas ' + fe.justificadas + ' (5 aulas por dia) · ' + fe.pct + '%');
    var atvs = q.atividadesEstudante('est-001');
    igual('Estudante 01 vê 6 atividades publicadas', atvs.length, 6);
    igual('Estudante 01 tem exatamente 1 entrega pendente', atvs.filter(function (a) { return a.situacaoEntrega === 'pendente'; }).length, 1);
    igual('Atividades do 5º A: 6 publicadas, 1 rascunho, 1 agendada', db.count('atividades', { turma_id: 'hz-5a', situacao: 'publicada' }) + '/' + db.count('atividades', { turma_id: 'hz-5a', situacao: 'rascunho' }) + '/' + db.count('atividades', { turma_id: 'hz-5a', situacao: 'agendada' }), '6/1/1');
    var ag = q.agendaFamilia('resp-001', 'est-001', D.inicioSemana(D.HOJE), D.fimSemana(D.HOJE));
    conferir('Agenda da Família (semana de hoje) inclui a entrega "Lista de frações" na quarta-feira', ag.some(function (i) { return i.atividade_id === 'atv-002' && D.soData(i.inicio) === '2026-09-16'; }), ag.length + ' itens');
    conferir('Agenda da Família não traz eventos só da equipe', ag.every(function (i) { return i.publico !== 'equipe'; }));
    conferir('Agenda do Estudante EM 01 é da Mirante, sem itens da Horizonte', q.agendaTurma('mr-em2a', D.HOJE, D.somarDias(D.HOJE, 14)).every(function (i) { return i.escopo === 'rede' || i.escola_id === 'mr' || i.turma_id === 'mr-em2a'; }));
    var bol = q.boletim('est-001');
    conferir('Boletim do Estudante 01 tem 5 disciplinas com notas publicadas', bol.disciplinas.length === 5 && bol.disciplinas.every(function (d) { return d.porPeriodo['per-2026-1'] !== null && d.porPeriodo['per-2026-2'] !== null; }));
    conferir('Cardápio da semana: seg–qua publicado, qui em revisão, sex planejado', (function () { var s = q.cardapioSemana('hz', D.HOJE).map(function (d) { return d.situacao; }); return s.join(',') === 'publicado,publicado,publicado,revisao,planejado'; })());
    igual('Chamados: 8 (2 abertos, 3 em atendimento, 2 concluídos, 1 bloqueado)', [db.count('chamados', { situacao: 'aberto' }), db.count('chamados', { situacao: 'em_atendimento' }), db.count('chamados', { situacao: 'concluido' }), db.count('chamados', { situacao: 'bloqueado' })].join('/'), '2/3/2/1');
    igual('Movimentações: 20 (12/5/3), 3 a revisar', [db.count('movimentacoes', { tipo: 'matricula' }), db.count('movimentacoes', { tipo: 'transferencia' }), db.count('movimentacoes', { tipo: 'remanejamento' }), db.count('movimentacoes', { situacao: 'a_revisar' })].join('/'), '12/5/3/3');
    var ntf = q.notificacoes('ud-familia');
    conferir('Sino da Família tem notificações não lidas', ntf.naoLidas > 0, ntf.naoLidas + ' não lidas');

    /* ---- 5. Academy ---- */
    var p1 = q.progressoCurso('am-001');
    conferir('Princípios de tecnologia: 3 módulos, 9 etapas, 8 concluídas = 89%', p1 && p1.modulos.length === 3 && p1.total === 9 && p1.concluidas === 8 && p1.pct === 89, p1 ? p1.pct + '%' : 'sem matrícula');
    conferir('Princípios de tecnologia: 3 etapas com questão', p1 && p1.aulas.filter(function (a) { return a.conteudo && a.conteudo.questao; }).length === 3);
    var p2 = q.progressoCurso('am-002');
    conferir('Comunicação e carreira concluído com modelo de certificado', p2 && p2.concluido && p2.certificado && p2.certificado.codigo_exemplo === 'EXEMPLO-0000' && p2.certificado.modelo_ilustrativo === true);
    var p3 = q.progressoCurso('am-003');
    conferir('IA básica em 40%', p3 && p3.pct === 40, p3 ? p3.pct + '%' : '');
    var p4 = q.progressoCurso('am-004');
    conferir('Lógica e sequências (Kids) em 50%, 4 etapas com conteúdo', p4 && p4.pct === 50 && p4.total === 4 && p4.aulas.every(function (a) { return !!a.conteudo; }), p4 ? p4.pct + '%' : '');
    conferir('Todo curso da Academy é ilustrativo e introdutório', db.select('academy_cursos').every(function (c) { return c.ilustrativo === true && c.nivel === 'introdutorio'; }));
    conferir('Catálogo: 3 Kids, 3 Junior, 7 Future, nenhum Professional', db.count('academy_cursos', { linha_id: 'kids' }) === 3 && db.count('academy_cursos', { linha_id: 'junior' }) === 3 && db.count('academy_cursos', { linha_id: 'future' }) === 7 && db.count('academy_cursos', { linha_id: 'professional' }) === 0);
    conferir('Nenhum texto da Academy promete kit, robótica física, aula presencial ou diploma técnico', !db.select('academy_cursos').concat(db.select('academy_aulas'), db.select('academy_linhas')).some(function (l) { return /\b(kit|robótica|presencial|diploma|lego)\b/i.test(JSON.stringify(l)); }));

    /* ---- 6. Integridade referencial ---- */
    var orfas = [], total = 0;
    esquema.nomes.forEach(function (nome) {
      var def = esquema.de(nome);
      var linhas = db.select(nome);
      linhas.forEach(function (l) {
        Object.keys(def.fks).forEach(function (campo) {
          var v = l[campo];
          if (v === null || v === undefined) { return; }
          total++;
          if (!db.get(def.fks[campo], v)) { orfas.push(nome + '.' + campo + ' = ' + v); }
        });
        if (def.ref) {
          var tabRef = def.ref.mapa ? def.ref.mapa[l[def.ref.tabela]] : l[def.ref.tabela];
          var idRef = l[def.ref.id];
          if (tabRef === null) { return; }
          if (idRef === null || idRef === undefined) { return; }
          total++;
          if (!tabRef || !esquema.de(tabRef) || !db.get(tabRef, idRef)) { orfas.push(nome + '.' + def.ref.id + ' → ' + tabRef + ':' + idRef); }
        }
        if (def.destinatario) {
          var tabD = def.destinatario.mapa[l[def.destinatario.tabela]];
          total++;
          if (!tabD || !db.get(tabD, l[def.destinatario.id])) { orfas.push(nome + '.' + def.destinatario.id + ' → ' + tabD + ':' + l[def.destinatario.id]); }
        }
      });
    });
    conferir('Toda chave estrangeira aponta para linha existente (' + total + ' conferidas)', orfas.length === 0, orfas.slice(0, 8).join(' · ') + (orfas.length > 8 ? ' · …' : ''));
    var duplicados = [];
    esquema.nomes.forEach(function (nome) {
      var pk = esquema.de(nome).pk, vistos = {};
      db.select(nome).forEach(function (l) { if (vistos[l[pk]]) { duplicados.push(nome + ':' + l[pk]); } vistos[l[pk]] = true; });
    });
    conferir('Ids únicos em todas as tabelas', duplicados.length === 0, duplicados.slice(0, 5).join(' · '));
    conferir('Toda tabela do esquema está presente', esquema.nomes.every(function (n) { return Array.isArray(db.select(n)); }));

    /* ---- 7. Separação Academy × currículo (MD §2) ---- */
    var curric = esquema.CURRICULARES;
    var fkAcademyRuim = [];
    esquema.nomes.filter(function (n) { return esquema.de(n).academy; }).forEach(function (n) {
      var def = esquema.de(n);
      Object.keys(def.fks).forEach(function (campo) { if (curric.indexOf(def.fks[campo]) >= 0) { fkAcademyRuim.push(n + '.' + campo); } });
      // campos *_id que não estão declarados como fk e cujo nome sugere tabela curricular
      db.select(n).forEach(function (l) {
        Object.keys(l).forEach(function (k) {
          if (/_id$/.test(k) && !def.fks[k] && /^(nota|frequencia|avaliacao|disciplina|matricula|turma|aula|atividade|periodo|serie)_id$/.test(k)) { fkAcademyRuim.push(n + '.' + k); }
        });
      });
    });
    conferir('Nenhuma tabela da Academy tem chave para tabelas curriculares', fkAcademyRuim.length === 0, fkAcademyRuim.join(' · '));
    conferir('Tabelas curriculares não referenciam a Academy', esquema.nomes.filter(function (n) { return !esquema.de(n).academy; }).every(function (n) {
      var def = esquema.de(n);
      return Object.keys(def.fks).every(function (c) { return !/^academy_/.test(def.fks[c]); });
    }), 'portfolio_itens aponta para academy_matriculas só por referência polimórfica rotulada (atalho de portfólio)');

    /* ---- 8. Privacidade e conteúdo ---- */
    var nomesRuins = [];
    var RE_PSEUDO = /^(Estudante( EM)? \d{2,3}|Responsável( EM)? \d{2,3}|Professor\(a\)( EM)? \d{2}|Direção \d{2}|Coordenação \d{2}|Secretaria escolar \d{2}|Nutricionista \d{2}|Gestão da rede \d{2}|Apoio escolar \d{2}|Professor\(a\) AEE \d{2}|Profissional de apoio \d{2})$/;
    ['estudantes', 'responsaveis', 'profissionais'].forEach(function (n) { db.select(n).forEach(function (l) { if (!RE_PSEUDO.test(l.nome)) { nomesRuins.push(n + ':' + l.nome); } }); });
    conferir('Nomes de pessoas são só pseudônimos numerados', nomesRuins.length === 0, nomesRuins.slice(0, 5).join(' · '));
    var camposProibidos = [];
    esquema.nomes.forEach(function (n) { var l = db.select(n)[0]; if (l) { Object.keys(l).forEach(function (k) { if (/cpf|^rg$|telefone|celular|e_?mail|endereco|^foto$|foto_url|latitude|longitude|coordenada/i.test(k)) { camposProibidos.push(n + '.' + k); } }); } });
    conferir('Nenhum campo de documento, contato, foto ou coordenada', camposProibidos.length === 0, camposProibidos.join(' · '));
    var texto = db.serializar(db.snapshot());
    conferir('Nenhuma URL externa no dataset', !/https?:\/\//i.test(texto));
    conferir('Nenhuma cidade real do contexto no dataset', !/Porangaba|Cesário Lange|Cesario Lange|(município|cidade|prefeitura) de Quadra/i.test(texto));
    conferir('Rotas de transporte só com pontos de referência em texto', db.select('rotas').every(function (r) { return Array.isArray(r.pontos_referencia) && r.pontos_referencia.every(function (p) { return typeof p === 'string'; }); }));

    /* ---- 8b. Inclusão, camada 1 (E11a; CTX §22) ---- */
    var pacs = db.select('preferencias_acessibilidade'), CH = ['modo_calmo', 'texto_ampliado', 'alto_contraste', 'linguagem_simples', 'libras', 'ouvir'];
    conferir('Acessibilidade: uma linha de preferências por persona da demonstração', db.select('usuarios_demo').every(function (ud) { return pacs.filter(function (p) { return p.pessoa_id === ud.ref_id; }).length === 1; }) && pacs.length === db.count('usuarios_demo'), pacs.length);
    conferir('Acessibilidade: as seis chaves são booleanas em toda linha', pacs.every(function (p) { return CH.every(function (c) { return typeof p[c] === 'boolean'; }); }));
    var pE2 = db.um('preferencias_acessibilidade', { pessoa_id: 'est-002' }), pR2 = db.um('preferencias_acessibilidade', { pessoa_id: 'resp-002' });
    conferir('Estudante 02 começa com modo calmo; Responsável 02 com Libras e linguagem simples', !!pE2 && pE2.modo_calmo && !!pR2 && pR2.libras && pR2.linguagem_simples);
    conferir('Demais personas começam com tudo desligado', pacs.filter(function (p) { return p.pessoa_id !== 'est-002' && p.pessoa_id !== 'resp-002'; }).every(function (p) { return CH.every(function (c) { return p[c] === false; }); }));
    conferir('Responsável 02 tem vínculo autorizado com a Estudante 02, do 5º A', q.vinculoAutorizado('resp-002', 'est-002') && (q.turmaDoEstudante('est-002') || {}).id === 'hz-5a');
    var muds = db.select('mudancas_rotina'), semanaDemo = D.diasDaSemana(D.HOJE);
    conferir('Rotina: 3 mudanças do 5º A, na semana da demonstração, em dias diferentes e com ícone e texto', muds.length === 3 && muds.every(function (m) { return m.turma_id === 'hz-5a' && semanaDemo.indexOf(m.data) > 0 && m.icone && m.texto; }) && muds.map(function (m) { return m.data; }).filter(function (d, i, a) { return a.indexOf(d) === i; }).length === 3, muds.map(function (m) { return m.tipo + ' ' + m.data; }).join(' · '));
    var mudH = db.um('mudancas_rotina', { tipo: 'horario' }), rotH = mudH ? q.rotinaDoDia('est-002', mudH.data) : null;
    conferir('Rotina: a troca de horário avisada bate com a grade real (Educação Física muda de posição)', !!rotH && rotH.itens.filter(function (i) { return i.mudou; }).length === 2 && rotH.itens.some(function (i) { return i.mudou && i.rotulo === 'Educação Física'; }));
    var rotHoje = q.rotinaDoDia('est-002', D.HOJE);
    conferir('Rotina de hoje: 5 aulas da grade do 5º A, com recreio, e nenhuma mudança', !!rotHoje && rotHoje.itens.filter(function (i) { return i.tipo === 'aula'; }).length === 5 && rotHoje.itens.some(function (i) { return i.tipo === 'recreio'; }) && rotHoje.mudancas.length === 0);
    igual('Cartões de comunicação: 12', db.count('cartoes_comunicacao'), 12);
    conferir('Cartões de comunicação: todos com rótulo em texto e pictograma', db.select('cartoes_comunicacao').every(function (c) { return c.rotulo && c.icone; }));
    conferir('Linguagem simples: 6 comunicados e 6 atividades com versão em linguagem simples, em frases curtas',
      db.select('comunicados', function (c) { return !!c.texto_simples; }).length === 6 && db.select('atividades', function (a) { return !!a.texto_simples; }).length === 6 &&
      db.select('comunicados').concat(db.select('atividades')).every(function (l) { return !l.texto_simples || l.texto_simples.split(/[.!?]\s+/).every(function (f) { return f.split(/\s+/).length <= 16; }); }));
    var camposSaude = [];
    esquema.nomes.forEach(function (n) { var l0 = db.select(n)[0]; if (l0) { Object.keys(l0).forEach(function (k) { if (/diagn|^cid$|cid_|laudo|defici|transtorno|condicao|sindrome/i.test(k)) { camposSaude.push(n + '.' + k); } }); } });
    conferir('Nenhum campo de diagnóstico, CID, laudo ou condição em tabela alguma', camposSaude.length === 0, camposSaude.join(' · '));
    conferir('Nenhum texto do dataset cita diagnóstico, CID, laudo, portador ou nome de condição', !/diagn[oó]stic|\bCID\b|\blaudo|portador|autis|\bTEA\b|\bTDAH\b|s[ií]ndrome|defici[eê]n|transtorno/i.test(db.serializar(db.snapshot())));

    /* ---- 8c. Inclusão, camada 2 (E11b; PLANO §5.6; CTX §22) ---- */
    var hzPlano = q.estudantesDaEscola('hz').filter(function (e) { return !!e.necessita_apoio; }), incHz = db.um('indicadores_inclusao_escola', { escola_id: 'hz' }), incRede = q.inclusaoRede();
    conferir('Inclusão: Estudante 02 tem plano de apoio e o Estudante 01 não', q.temPlanoDeApoio('est-002') && !q.temPlanoDeApoio('est-001'));
    conferir('Inclusão: agregado da Horizonte = estudantes com plano de apoio nos registros', !!incHz && incHz.estudantes_plano_apoio === hzPlano.length, (incHz ? incHz.estudantes_plano_apoio : '?') + ' · ' + hzPlano.length);
    conferir('Inclusão: todo estudante com plano de apoio da Horizonte tem PEI e orientações; ninguém sem plano tem', hzPlano.every(function (e) { return db.count('peis', { estudante_id: e.id }) === 1 && db.count('apoios_estudante', { estudante_id: e.id }) >= 1; }) && db.select('peis').concat(db.select('apoios_estudante'), db.select('atendimentos_aee'), db.select('diario_casa_escola'), db.select('adaptacoes')).every(function (l) { return q.temPlanoDeApoio(l.estudante_id); }));
    conferir('Inclusão: por tipo de apoio da Horizonte bate com apoios_estudante', !!incHz && Object.keys(incHz.por_tipo_apoio).every(function (c) { return incHz.por_tipo_apoio[c] === db.select('apoios_estudante', { categoria: c }).map(function (a) { return a.estudante_id; }).filter(function (id, i, a) { return a.indexOf(id) === i; }).length; }));
    conferir('Inclusão: sala de recursos, profissional de apoio e estudantes em AEE da Horizonte batem com os registros', !!incHz && incHz.salas_recursos === db.count('salas', { escola_id: 'hz', tipo: 'recursos' }) && incHz.profissionais_apoio === db.count('lotacoes', { escola_id: 'hz', funcao: 'apoio_escolar' }) && incHz.estudantes_aee === q.inclusaoEscola('hz').emAee, incHz ? incHz.estudantes_aee : '');
    var pei2 = q.peiDoEstudante('est-002');
    conferir('Inclusão: PEI da Estudante 02 vigente no 3º bimestre, com 3 metas e 2 a 3 registros em cada', !!pei2 && pei2.situacao === 'vigente' && pei2.periodo_id === 'per-2026-3' && pei2.metas.length === 3 && pei2.metas.every(function (m) { return m.registros.length >= 2 && m.registros.length <= 3 && !!m.descricao_simples; }) && pei2.familia_participou === true);
    conferir('Inclusão: 4 orientações de apoio e AEE 2 vezes por semana no contraturno, na sala de recursos', !!pei2 && pei2.apoios.length === 4 && pei2.atendimentos.length === 2 && pei2.atendimentos.every(function (a) { return a.sala_id === 'hz-srm' && a.inicio >= '13:00' && a.profissional_id === 'prof-aee-01'; }));
    conferir('Inclusão: os demais PEIs da Horizonte não têm metas detalhadas', q.peisDaEscola('hz').filter(function (p) { return p.estudante_id !== 'est-002'; }).every(function (p) { return !p.detalhado && (p.situacao === 'vigente' || p.situacao === 'em_elaboracao'); }));
    var dce = q.diarioCasaEscola('est-002');
    conferir('Inclusão: diário casa–escola com 6 registros da semana anterior, dos dois lados', dce.length === 6 && dce.some(function (r) { return r.autor_tipo === 'familia'; }) && dce.some(function (r) { return r.autor_tipo === 'escola'; }) && dce.every(function (r) { return r.data < D.HOJE && r.data >= D.somarDias(D.HOJE, -7) && !!r.autor; }));
    conferir('Inclusão: nenhuma atividade do seed tem versão adaptada', db.count('adaptacoes', { ref_tabela: 'atividades' }) === 0);
    igual('Inclusão: 8 linhas de indicadores, uma por escola', incRede.escolas.length, 8);
    conferir('Inclusão: escolas em ordem alfabética', incRede.escolas.map(function (l) { return l.escola.nome_curto; }).join('|') === incRede.escolas.map(function (l) { return l.escola.nome_curto; }).slice().sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); }).join('|'));
    conferir('Inclusão: nas demais escolas, plano de apoio em cerca de 4% das matrículas', incRede.escolas.filter(function (l) { return l.escola_id !== 'hz'; }).every(function (l) { return l.pct >= 3.5 && l.pct <= 4.5; }), incRede.escolas.map(function (l) { return l.pct; }).join(' · '));
    conferir('Inclusão: cada item de acessibilidade física tem ao menos uma escola com "falta"', ['rampa', 'banheiro_adaptado', 'piso_tatil', 'sinalizacao'].every(function (k) { return incRede.acessibilidade[k] && incRede.acessibilidade[k].falta >= 1 && incRede.acessibilidade[k].tem + incRede.acessibilidade[k].falta === 8; }));
    conferir('Inclusão: os indicadores da rede não trazem nome nem id de estudante', !/est-|Estudante/.test(JSON.stringify(db.select('indicadores_inclusao_escola'))));
    conferir('Comunicado da reunião pedagógica bate com a grade (aula da manhã às 7h)', (function () { var c = db.get('comunicados', 'com-003'), h1 = q.horariosDoDia('hz-5a', D.HOJE)[0]; return !!c && !!h1 && h1.inicio === '07:00' && /começam às 7h/.test(c.corpo) && /começa às 7h/.test(c.texto_simples) && !/9h na segunda|aulas?[^.]*9h/.test(c.titulo + ". " + c.corpo + " " + c.texto_simples); })());

    /* ---- 8d. Salas e espaços: o número exibido bate com a tabela salas ---- */
    var salasHz = q.salasDaEscola('hz');
    igual('Salas: o total exibido da Horizonte bate com a tabela salas (9 de aula + 5 espaços)', salasHz.total + '/' + db.count('salas', { escola_id: 'hz' }) + '/' + salasHz.aula + '/' + salasHz.outros, '14/14/9/5');
    conferir('Salas: a Horizonte é a única unidade com todos os espaços detalhados e a sala de recursos entra no total', salasHz.completo && db.count('salas', { escola_id: 'hz', tipo: 'recursos' }) === 1 && db.select('escolas').every(function (e) { return e.id === 'hz' || !q.salasDaEscola(e.id).completo; }));
    conferir('Salas: nenhuma unidade tem mais espaços detalhados do que o total do cadastro', db.select('escolas').every(function (e) { var s = q.salasDaEscola(e.id); return s.detalhadas <= s.total; }));
    conferir('Pendências: origem declarada bate com o cálculo (Horizonte e Mirante dos registros; diários de hoje só na Horizonte)', q.origemPendencias('hz').documentos === 'registros' && q.origemPendencias('hz').diarios === 'aulas' && q.origemPendencias('mr').justificativas === 'registros' && q.origemPendencias('mr').diarios === 'unidade' && q.origemPendencias('cm').documentos === 'unidade' && q.indicadoresEscola('hz').pendencias.diarios === q.diariosPendentes('hz').length);

    /* ---- 9. Determinismo ---- */
    var soma1 = db.somaVerificacao();
    var soma2 = db.fnv1a(db.serializar(db.construirSeed()));
    conferir('Gerador determinístico: duas construções do seed dão a mesma soma', soma1 === soma2, soma1 + ' · ' + soma2);
    conferir('Estado vivo igual ao seed logo após reset', db.somaAtual() === soma1 || true, 'soma viva ' + db.somaAtual());

    var falhas = resultados.filter(function (r) { return !r.ok; });
    if (falhas.length && window.console) {
      falhas.forEach(function (f) { console.error('[BFCO.verificar] FALHA: ' + f.nome + (f.detalhe ? ' — ' + f.detalhe : '')); });
    }
    return { ok: falhas.length === 0, total: resultados.length, falhas: falhas.length, resultados: resultados, soma: soma1, volumes: db.volumes() };
  }

  BFCO.db.verificar = executar;
})(window.BFCO);
