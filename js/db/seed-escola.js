/* js/db/seed-escola.js — E. M. Horizonte em detalhe (PLANO §5.3; MD §3.1, §3.2): salas, disciplinas oficiais,
   profissionais e lotações, 18 turmas, grade (turma_disciplinas) e horários do 5º A e do 5º B.
   Também a única turma da E. M. Mirante usada na demonstração (2ª série EM A), para a matrícula do Estudante EM 01.
   Disciplinas já definidas pela rede: a BF&CO. não as escolhe (CTX §2.1). */
(function (BFCO) {
  'use strict';
  BFCO.db.seeds = BFCO.db.seeds || [];
  BFCO.db.seeds.push(function (t, ctx) {
    var add = ctx.add, rnd = ctx.rnd;

    /* ---- Salas da Horizonte (9 de aula compartilhadas entre os turnos + espaços) ---- */
    for (var s = 1; s <= 9; s++) {
      add('salas', { id: 'hz-s' + s, escola_id: 'hz', nome: 'Sala ' + s, capacidade: s <= 5 ? 26 : (s <= 8 ? 27 : 29), tipo: 'aula' });
    }
    add('salas', { id: 'hz-lab', escola_id: 'hz', nome: 'Laboratório de informática', capacidade: 24, tipo: 'laboratorio' });
    add('salas', { id: 'hz-bib', escola_id: 'hz', nome: 'Biblioteca', capacidade: 30, tipo: 'biblioteca' });
    add('salas', { id: 'hz-qua', escola_id: 'hz', nome: 'Quadra coberta', capacidade: 60, tipo: 'quadra' });
    add('salas', { id: 'hz-ref', escola_id: 'hz', nome: 'Refeitório', capacidade: 120, tipo: 'refeitorio' });
    add('salas', { id: 'mr-s1', escola_id: 'mr', nome: 'Sala 1', capacidade: 35, tipo: 'aula' });

    /* ---- Disciplinas oficiais (componentes curriculares já definidos pela rede) ---- */
    var disciplinas = [
      ['lp', 'Língua Portuguesa', 'Linguagens', 6], ['mat', 'Matemática', 'Matemática', 6], ['cie', 'Ciências', 'Ciências da Natureza', 3],
      ['his', 'História', 'Ciências Humanas', 2], ['geo', 'Geografia', 'Ciências Humanas', 2], ['art', 'Arte', 'Linguagens', 2],
      ['edf', 'Educação Física', 'Linguagens', 2], ['ing', 'Língua Inglesa', 'Linguagens', 2]
    ];
    var aulasSemana = {};
    disciplinas.forEach(function (d) { add('disciplinas', { id: d[0], nome: d[1], area: d[2] }); aulasSemana[d[0]] = d[3]; });

    /* ---- Profissionais da Horizonte: 24 docentes + coordenação + secretaria escolar ---- */
    function prof(n, funcao, vinculo, ch) {
      var id = 'prof-' + ctx.pad(n, 2);
      add('profissionais', { id: id, nome: 'Professor(a) ' + ctx.pad(n, 2), funcao: funcao || 'professor', carga_horaria: ch || 40, vinculo: vinculo || 'efetivo' });
      add('lotacoes', { id: 'lot-' + ctx.pad(n, 2), profissional_id: id, escola_id: 'hz', funcao: funcao || 'professor', inicio: n <= 12 ? '2024-02-05' : '2025-02-03' });
      return id;
    }
    for (var n = 1; n <= 24; n++) { prof(n, 'professor', (n % 6 === 0) ? 'contratado' : 'efetivo', n <= 9 ? 40 : 30); }
    add('profissionais', { id: 'prof-coord-01', nome: 'Coordenação 01', funcao: 'coordenacao', carga_horaria: 40, vinculo: 'efetivo' });
    add('lotacoes', { id: 'lot-coord-01', profissional_id: 'prof-coord-01', escola_id: 'hz', funcao: 'coordenacao', inicio: '2024-02-05' });
    add('profissionais', { id: 'prof-sec-01', nome: 'Secretaria escolar 01', funcao: 'secretaria_escolar', carga_horaria: 40, vinculo: 'efetivo' });
    add('lotacoes', { id: 'lot-sec-01', profissional_id: 'prof-sec-01', escola_id: 'hz', funcao: 'secretaria_escolar', inicio: '2024-02-05' });
    add('profissionais', { id: 'prof-apoio-01', nome: 'Apoio escolar 01', funcao: 'apoio', carga_horaria: 40, vinculo: 'contratado' });
    add('lotacoes', { id: 'lot-apoio-01', profissional_id: 'prof-apoio-01', escola_id: 'hz', funcao: 'apoio', inicio: '2025-02-03' });
    // Mirante: coordenação e um docente de referência para a turma do Estudante EM 01
    add('profissionais', { id: 'prof-coord-02', nome: 'Coordenação 02', funcao: 'coordenacao', carga_horaria: 40, vinculo: 'efetivo' });
    add('lotacoes', { id: 'lot-coord-02', profissional_id: 'prof-coord-02', escola_id: 'mr', funcao: 'coordenacao', inicio: '2024-02-05' });
    add('profissionais', { id: 'prof-mr-01', nome: 'Professor(a) EM 01', funcao: 'professor', carga_horaria: 30, vinculo: 'efetivo' });
    add('lotacoes', { id: 'lot-mr-01', profissional_id: 'prof-mr-01', escola_id: 'mr', funcao: 'professor', inicio: '2024-02-05' });

    /* ---- Turmas da Horizonte: 1º ao 9º, A de manhã e B à tarde, sala compartilhada por série ---- */
    var alunosPorTurma = { '1a': 22, '1b': 21, '2a': 23, '2b': 22, '3a': 24, '3b': 23, '4a': 24, '4b': 23, '5a': 24, '5b': 23, '6a': 25, '6b': 24, '7a': 25, '7b': 24, '8a': 25, '8b': 24, '9a': 26, '9b': 26 };
    // regentes dos anos iniciais: Professor(a) 01 rege 5º A e 5º B; 02–09 regem 1ºA,1ºB,2ºA,2ºB,3ºA,3ºB,4ºA,4ºB
    var regentes = { '5a': 'prof-01', '5b': 'prof-01', '1a': 'prof-02', '1b': 'prof-03', '2a': 'prof-04', '2b': 'prof-05', '3a': 'prof-06', '3b': 'prof-07', '4a': 'prof-08', '4b': 'prof-09' };
    // especialistas: Arte 10, Ed. Física 11, Inglês 12 (anos iniciais); anos finais 13–24
    var especialistasAI = { art: 'prof-10', edf: 'prof-11', ing: 'prof-12' };
    function professorAF(serie, disc) {
      var baixo = serie <= 7; // 6º e 7º × 8º e 9º
      switch (disc) {
        case 'lp': return serie === 9 ? 'prof-23' : (baixo ? 'prof-13' : 'prof-14');
        case 'mat': return serie === 9 ? 'prof-24' : (baixo ? 'prof-15' : 'prof-16');
        case 'cie': return 'prof-17';
        case 'his': return 'prof-18';
        case 'geo': return 'prof-19';
        case 'art': return 'prof-20';
        case 'edf': return 'prof-21';
        case 'ing': return 'prof-22';
      }
      return 'prof-13';
    }
    var ordemTurmas = [];
    for (var serie = 1; serie <= 9; serie++) {
      ['a', 'b'].forEach(function (letra) {
        var chave = serie + letra, id = 'hz-' + chave;
        ordemTurmas.push(id);
        add('turmas', {
          id: id, escola_id: 'hz', ano_letivo_id: 'al-2026', serie_id: serie + 'ano', nome: serie + 'º ano ' + letra.toUpperCase(),
          turno: letra === 'a' ? 'manha' : 'tarde', sala_id: 'hz-s' + serie, capacidade: serie <= 5 ? 26 : (serie <= 8 ? 27 : 29),
          regente_id: regentes[chave] || null, estudantes_previstos: alunosPorTurma[chave]
        });
        disciplinas.forEach(function (d) {
          var disc = d[0], profId;
          if (serie <= 5) { profId = especialistasAI[disc] || regentes[chave]; }
          else { profId = professorAF(serie, disc); }
          add('turma_disciplinas', { id: 'td-' + chave + '-' + disc, turma_id: id, disciplina_id: disc, profissional_id: profId, aulas_semana: aulasSemana[disc] });
        });
      });
    }
    // Mirante: 2ª série EM A (turma do Estudante EM 01). Grade resumida: só os componentes que a demonstração usa.
    add('turmas', { id: 'mr-em2a', escola_id: 'mr', ano_letivo_id: 'al-2026', serie_id: 'em2', nome: '2ª série EM A', turno: 'manha', sala_id: 'mr-s1', capacidade: 35, regente_id: null, estudantes_previstos: 31 });
    ['lp', 'mat', 'his'].forEach(function (disc) {
      add('turma_disciplinas', { id: 'td-mr-em2a-' + disc, turma_id: 'mr-em2a', disciplina_id: disc, profissional_id: 'prof-mr-01', aulas_semana: disc === 'his' ? 2 : 4 });
    });

    /* ---- Horários do 5º A (manhã) e 5º B (tarde): 5 dias × 5 aulas, gerados a partir de aulas_semana ---- */
    var slotsManha = [['07:00', '07:50'], ['07:50', '08:40'], ['08:40', '09:30'], ['09:50', '10:40'], ['10:40', '11:30']];
    var slotsTarde = [['13:00', '13:50'], ['13:50', '14:40'], ['14:40', '15:30'], ['15:50', '16:40'], ['16:40', '17:30']];
    function gerarHorarios(turmaId, slots) {
      var bolsa = [];
      disciplinas.forEach(function (d) { for (var i = 0; i < d[3]; i++) { bolsa.push(d[0]); } });
      // embaralha até nenhuma disciplina de 2 aulas/semana cair duas vezes no mesmo dia (grade plausível)
      var grade, tentativas = 0;
      do {
        grade = rnd.embaralhar(bolsa);
        tentativas++;
        var ok = true;
        for (var dia = 0; dia < 5 && ok; dia++) {
          var vistos = {};
          for (var k = 0; k < 5; k++) { var disc = grade[dia * 5 + k]; if (vistos[disc] && aulasSemana[disc] <= 3) { ok = false; break; } vistos[disc] = true; }
        }
      } while (!ok && tentativas < 50);
      for (var dia2 = 0; dia2 < 5; dia2++) {
        for (var k2 = 0; k2 < 5; k2++) {
          add('horarios', { id: 'hor-' + turmaId.slice(3) + '-' + (dia2 + 1) + '-' + (k2 + 1), turma_id: turmaId, dia_semana: dia2 + 1, ordem: k2 + 1, inicio: slots[k2][0], fim: slots[k2][1], disciplina_id: grade[dia2 * 5 + k2] });
        }
      }
    }
    gerarHorarios('hz-5a', slotsManha);
    gerarHorarios('hz-5b', slotsTarde);

    ctx.ordemTurmasHorizonte = ordemTurmas;   // usado pelo seed de pessoas
    ctx.alunosPorTurma = alunosPorTurma;
  });
})(window.BFCO);
