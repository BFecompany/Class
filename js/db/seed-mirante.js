/* js/db/seed-mirante.js — amostra nominal da E. M. Mirante (E10; PLANO §5.3): a turma do Estudante EM 01 (2ª série EM A)
   com os 31 estudantes previstos, grade de 25 aulas semanais, aulas e frequência do 3º bimestre até a última sexta-feira,
   avaliações e notas, cardápio de duas semanas e os registros da secretaria escolar (solicitações, justificativas,
   autorizações) que fazem os contadores da unidade virem dos dados: 12 solicitações em aberto e 7 justificativas a analisar.
   Os agregados publicados da unidade (708 estudantes, 28 turmas, 37 professores, 93,4%) continuam em indicadores_escola:
   esta turma é uma amostra de 1 das 28. Carregado por último para não deslocar a sequência do gerador dos outros seeds.
   Só pseudônimos numerados; nenhum contato, documento ou foto. */
(function (BFCO) {
  'use strict';
  BFCO.db.seeds = BFCO.db.seeds || [];
  BFCO.db.seeds.push(function (t, ctx) {
    var add = ctx.add, rnd = ctx.rnd, pad = ctx.pad, D = ctx.datas, HOJE = ctx.HOJE;
    var TURMA = 'mr-em2a';

    /* ---- Componentes do ensino médio e docentes da turma ---- */
    add('disciplinas', { id: 'bio', nome: 'Biologia', area: 'Ciências da Natureza' });
    add('disciplinas', { id: 'fis', nome: 'Física', area: 'Ciências da Natureza' });
    add('disciplinas', { id: 'qui', nome: 'Química', area: 'Ciências da Natureza' });
    for (var p = 2; p <= 6; p++) {
      add('profissionais', { id: 'prof-mr-' + pad(p, 2), nome: 'Professor(a) EM ' + pad(p, 2), funcao: 'professor', carga_horaria: 30, vinculo: p === 6 ? 'contratado' : 'efetivo' });
      add('lotacoes', { id: 'lot-mr-' + pad(p, 2), profissional_id: 'prof-mr-' + pad(p, 2), escola_id: 'mr', funcao: 'professor', inicio: '2025-02-03' });
    }
    add('profissionais', { id: 'prof-sec-02', nome: 'Secretaria escolar 02', funcao: 'secretaria_escolar', carga_horaria: 40, vinculo: 'efetivo' });
    add('lotacoes', { id: 'lot-sec-02', profissional_id: 'prof-sec-02', escola_id: 'mr', funcao: 'secretaria_escolar', inicio: '2024-02-05' });
    // lp, mat e his já estão na grade (seed-escola.js) com Professor(a) EM 01
    var docente = { lp: 'prof-mr-01', mat: 'prof-mr-01', his: 'prof-mr-01', geo: 'prof-mr-02', ing: 'prof-mr-03', art: 'prof-mr-03', edf: 'prof-mr-04', bio: 'prof-mr-05', qui: 'prof-mr-05', fis: 'prof-mr-06' };
    var semana = { geo: 2, ing: 2, art: 1, edf: 2, bio: 3, qui: 2, fis: 3 };
    Object.keys(semana).forEach(function (disc) {
      add('turma_disciplinas', { id: 'td-mr-em2a-' + disc, turma_id: TURMA, disciplina_id: disc, profissional_id: docente[disc], aulas_semana: semana[disc] });
    });

    /* ---- Horários: 5 dias × 5 aulas da manhã (grade fixa, 25 aulas semanais) ---- */
    var slots = [['07:00', '07:50'], ['07:50', '08:40'], ['08:40', '09:30'], ['09:50', '10:40'], ['10:40', '11:30']];
    var grade = [
      ['lp', 'mat', 'bio', 'his', 'ing'],
      ['mat', 'fis', 'qui', 'lp', 'edf'],
      ['bio', 'lp', 'geo', 'mat', 'art'],
      ['fis', 'mat', 'his', 'ing', 'qui'],
      ['lp', 'bio', 'geo', 'fis', 'edf']
    ];
    grade.forEach(function (dia, d) {
      dia.forEach(function (disc, k) {
        add('horarios', { id: 'hor-mr-em2a-' + (d + 1) + '-' + (k + 1), turma_id: TURMA, dia_semana: d + 1, ordem: k + 1, inicio: slots[k][0], fim: slots[k][1], disciplina_id: disc });
      });
    });

    /* ---- Estudantes EM 02 a EM 31 (o EM 01 vem de seed-pessoas.js), cada um com um responsável ---- */
    var estudantes = ['est-em-01'];
    for (var n = 2; n <= 31; n++) {
      var estId = 'est-em-' + pad(n, 2), respId = 'resp-em-' + pad(n, 2);
      estudantes.push(estId);
      add('estudantes', { id: estId, nome: 'Estudante EM ' + pad(n, 2), data_nascimento: '2010-' + pad(rnd.inteiro(1, 12), 2) + '-' + pad(rnd.inteiro(1, 28), 2), codigo_matricula: 'MR-2026-' + pad(n <= 17 ? 99 + n : 100 + n, 4), necessita_apoio: false, rota_id: null });
      add('matriculas', { id: 'mat-em-' + pad(n, 2), estudante_id: estId, turma_id: TURMA, ano_letivo_id: 'al-2026', situacao: 'ativa', data: '2026-02-02' });
      add('responsaveis', { id: respId, nome: 'Responsável EM ' + pad(n, 2), prefere_canal: rnd.chance(0.8) ? 'app' : 'atendimento_escola' });
      add('vinculos', { id: 'vin-em-' + pad(n, 2), responsavel_id: respId, estudante_id: estId, parentesco: rnd.escolher(['mae', 'mae', 'pai', 'responsavel_legal']), autorizado: true, pode_ver_academy: rnd.chance(0.7) });
    }

    /* ---- Aulas do 3º bimestre até a última sexta-feira (todas com diário salvo; hoje não entra) ---- */
    var conteudos = {
      lp: ['Leitura de conto contemporâneo', 'Resenha crítica: estrutura', 'Período composto por subordinação', 'Romantismo: contexto e autores', 'Produção de texto dissertativo'],
      mat: ['Funções exponenciais', 'Logaritmos: definição e propriedades', 'Progressões aritméticas', 'Progressões geométricas', 'Resolução de problemas'],
      his: ['Revoluções do século XVIII', 'Brasil Império: Primeiro Reinado', 'Período regencial', 'Segundo Reinado'],
      geo: ['Urbanização brasileira', 'Redes de transporte', 'População e migrações', 'Cartografia temática'],
      ing: ['Reading: short articles', 'Past tenses review', 'Vocabulary: work and study', 'Listening practice'],
      art: ['Arte moderna no Brasil', 'Fotografia e enquadramento', 'Projeto de cartaz'],
      edf: ['Esportes coletivos: fundamentos', 'Condicionamento físico', 'Jogos de rede', 'Atividade física e saúde'],
      bio: ['Genética: primeira lei', 'Genética: segunda lei', 'Sistemas do corpo humano', 'Ecologia de populações'],
      fis: ['Calorimetria', 'Dilatação térmica', 'Leis da termodinâmica', 'Ondas: conceitos iniciais'],
      qui: ['Soluções e concentração', 'Termoquímica', 'Cinética química', 'Equilíbrio químico']
    };
    var periodo3 = D.BIMESTRES[2];
    var dias = D.diasLetivos(periodo3.inicio, HOJE).filter(function (d) { return d < HOJE; });
    var aulasPorDia = {}, contAula = 0, indice = {};
    dias.forEach(function (data) {
      aulasPorDia[data] = [];
      grade[D.diaSemana(data) - 1].forEach(function (disc, k) {
        contAula++;
        indice[disc] = (indice[disc] || 0) + 1;
        var id = 'aula-mr-' + pad(contAula, 4);
        add('aulas', { id: id, turma_id: TURMA, disciplina_id: disc, profissional_id: docente[disc], data: data, ordem: k + 1, conteudo: conteudos[disc][(indice[disc] - 1) % conteudos[disc].length], observacao: '', diario_situacao: 'salvo' });
        aulasPorDia[data].push(id);
      });
    });

    /* ---- Justificativas: 1 aceita do EM 01 e 7 a analisar (o contador da unidade vem daqui) ---- */
    add('justificativas', { id: 'jus-mr-01', estudante_id: 'est-em-01', responsavel_id: 'resp-001', data: '2026-08-12', motivo: 'Compromisso familiar informado pela família', situacao: 'aceita' });
    var faltas = { 'est-em-01': { '2026-08-12': 'justificada', '2026-08-25': 'ausente', '2026-09-01': 'ausente' } };
    [['05', '2026-09-08', 'em_analise'], ['09', '2026-09-09', 'em_analise'], ['12', '2026-09-09', 'em_analise'], ['16', '2026-09-10', 'em_analise'],
     ['20', '2026-09-10', 'enviada'], ['24', '2026-09-11', 'enviada'], ['28', '2026-09-11', 'enviada']].forEach(function (j, i) {
      var id = 'est-em-' + j[0];
      add('justificativas', { id: 'jus-mr-' + pad(i + 2, 2), estudante_id: id, responsavel_id: 'resp-em-' + j[0], data: j[1], motivo: 'Motivo informado pela família (registro restrito)', situacao: j[2] });
      faltas[id] = {}; faltas[id][j[1]] = 'ausente';
    });

    /* ---- Frequências: ausência por dia; EM 01 com 3 dias de ausência no bimestre (1 justificada) ---- */
    var contFrq = 0;
    estudantes.forEach(function (id) {
      var aus = faltas[id] || {};
      if (id !== 'est-em-01') { dias.forEach(function (d) { if (!aus[d] && rnd.chance(0.06)) { aus[d] = rnd.chance(0.2) ? 'justificada' : 'ausente'; } }); }
      dias.forEach(function (data) {
        var sit = aus[data] || 'presente';
        aulasPorDia[data].forEach(function (aulaId) {
          contFrq++;
          add('frequencias', { id: 'frq-mr-' + pad(contFrq, 5), aula_id: aulaId, estudante_id: id, situacao: sit, justificativa_id: (id === 'est-em-01' && sit === 'justificada') ? 'jus-mr-01' : null });
        });
      });
    });

    /* ---- Avaliações dos três bimestres (10 componentes) e notas das já publicadas ---- */
    var discs = ['lp', 'mat', 'his', 'geo', 'ing', 'art', 'edf', 'bio', 'fis', 'qui'];
    var datas = {
      'per-2026-1': ['2026-04-06', '2026-04-07', '2026-04-08', '2026-04-09', '2026-04-10', '2026-04-13', '2026-04-14', '2026-04-15', '2026-04-16', '2026-04-17'],
      'per-2026-2': ['2026-06-15', '2026-06-16', '2026-06-17', '2026-06-18', '2026-06-19', '2026-06-22', '2026-06-23', '2026-06-24', '2026-06-25', '2026-06-26'],
      'per-2026-3': ['2026-09-01', '2026-09-02', '2026-09-21', '2026-09-22', '2026-09-03', '2026-09-24', '2026-09-28', '2026-09-08', '2026-09-10', '2026-09-29']
    };
    var contAva = 0, contNota = 0;
    D.BIMESTRES.slice(0, 3).forEach(function (per) {
      discs.forEach(function (disc, i) {
        contAva++;
        var id = 'ava-mr-' + pad(contAva, 3), data = datas[per.id][i], publicada = data < HOJE;
        add('avaliacoes', { id: id, turma_id: TURMA, disciplina_id: disc, periodo_id: per.id, titulo: 'Avaliação de ' + ctx.get('disciplinas', disc).nome + ' · ' + per.nome, data: data, peso: 1, publicada_familia: publicada });
        if (!publicada) { return; }
        estudantes.forEach(function (estId) {
          contNota++;
          var v = estId === 'est-em-01' ? Math.min(10, rnd.decimal(6.8, 9.4, 1)) : Math.min(10, Math.max(4, rnd.decimal(5.2, 10.3, 1)));
          add('notas', { id: 'nota-mr-' + pad(contNota, 4), avaliacao_id: id, estudante_id: estId, valor: v, devolutiva: v >= 9 ? 'Excelente desempenho.' : (v < 6 ? 'Vamos retomar o conteúdo juntos.' : null) });
        });
      });
    });

    /* ---- Merenda da Mirante: semana anterior e semana atual (seg–qui publicado, sex em revisão) ---- */
    var almocos = ['Arroz, feijão, carne de panela e salada', 'Arroz, feijão, frango assado e legumes', 'Macarrão ao molho, carne moída e salada', 'Arroz, feijão, omelete e couve refogada', 'Arroz, feijão, peixe e purê de batata', 'Arroz, lentilha, frango e abóbora', 'Baião de dois, frango e salada', 'Arroz, feijão, carne moída e chuchu'];
    var lanches = ['Pão com queijo e fruta', 'Iogurte e granola', 'Fruta da estação e biscoito', 'Sanduíche natural e suco', 'Bolo simples e leite', 'Vitamina de fruta e pão', 'Cuscuz e leite', 'Fruta e pão com requeijão'];
    var contCard = 0, k = 0;
    D.diasDaSemana('2026-09-07').concat(D.diasDaSemana(HOJE)).forEach(function (data) {
      if (!D.diaLetivo(data)) { return; }
      var sit = data === '2026-09-18' ? 'revisao' : 'publicado';
      ['lanche', 'almoco'].forEach(function (ref) {
        contCard++;
        add('cardapios', { id: 'card-mr-' + pad(contCard, 3), escola_id: 'mr', data: data, refeicao: ref, itens: ref === 'lanche' ? lanches[k % lanches.length] : almocos[k % almocos.length], situacao: sit, responsavel_id: 'prof-nutri-01' });
      });
      k++;
    });

    /* ---- Secretaria escolar: 12 solicitações em aberto e 2 prontas; autorizações da Feira de profissões ---- */
    var tipos = ['declaracao_matricula', 'declaracao_frequencia', 'historico', 'declaracao_matricula', 'transferencia', 'declaracao_frequencia'];
    [['02', 'recebida', '2026-09-13T19:10'], ['03', 'em_analise', '2026-09-09T08:40'], ['06', 'recebida', '2026-09-12T10:05'], ['08', 'em_analise', '2026-09-08T14:20'],
     ['11', 'pendente_documento', '2026-09-03T09:30'], ['14', 'recebida', '2026-09-11T16:45'], ['17', 'em_analise', '2026-09-10T11:15'], ['19', 'recebida', '2026-09-13T08:55'],
     ['22', 'em_analise', '2026-09-09T15:30'], ['25', 'pendente_documento', '2026-09-04T10:00'], ['27', 'recebida', '2026-09-12T18:25'], ['30', 'em_analise', '2026-09-10T09:50'],
     ['04', 'pronta', '2026-08-31T09:00'], ['21', 'pronta', '2026-09-02T13:40']].forEach(function (s, i) {
      var atualizada = s[1] === 'recebida' ? s[2] : D.somarDias(s[2].slice(0, 10), s[1] === 'pronta' ? 4 : 1) + 'T10:30';
      add('solicitacoes_documentos', { id: 'sol-mr-' + pad(i + 1, 2), escola_id: 'mr', estudante_id: 'est-em-' + s[0], responsavel_id: 'resp-em-' + s[0], tipo: tipos[i % tipos.length], situacao: s[1], aberta_em: s[2], atualizada_em: atualizada });
    });
    [['02', 'autorizada', '2026-09-11T19:20'], ['03', 'pendente', null], ['04', 'autorizada', '2026-09-12T08:15'], ['05', 'nao_autorizada', '2026-09-12T12:40'], ['06', 'pendente', null]].forEach(function (a, i) {
      add('autorizacoes', { id: 'aut-mr-' + pad(i + 1, 2), evento_id: 'evt-014', estudante_id: 'est-em-' + a[0], responsavel_id: 'resp-em-' + a[0], situacao: a[1], respondida_em: a[2] });
    });

    /* ---- Conversa com registro do Estudante EM 01 com professor da própria disciplina (a coordenação acompanha) ---- */
    add('conversas', { id: 'cnv-008', canal: 'estudante_professor', escola_id: 'mr', turma_id: TURMA, estudante_id: 'est-em-01', responsavel_id: null, profissional_id: 'prof-mr-01', assunto: 'Dúvida sobre a resenha do livro', situacao: 'respondida' });
    [['estudante', 'est-em-01', 'Professor(a), a resenha do livro do bimestre precisa ter quantas linhas? Posso citar trechos?', '2026-09-10T15:10'],
     ['profissional', 'prof-mr-01', 'Entre 25 e 30 linhas. Pode citar trechos curtos, sempre entre aspas e com a página. O roteiro está em Materiais da turma.', '2026-09-10T17:05'],
     ['estudante', 'est-em-01', 'Obrigado, vou seguir o roteiro.', '2026-09-10T17:20']].forEach(function (m, i) {
      add('mensagens', { id: 'msg-mr-' + pad(i + 1, 2), conversa_id: 'cnv-008', autor_tipo: m[0], autor_id: m[1], texto: m[2], enviada_em: m[3], simulada: false });
    });
    add('materiais', { id: 'matl-mr-01', turma_id: TURMA, disciplina_id: 'lp', titulo: 'Roteiro da resenha do livro do bimestre', tipo: 'pdf', descricao: 'Estrutura da resenha e critérios combinados em aula.', publicado_em: '2026-09-08' });
  });
})(window.BFCO);
