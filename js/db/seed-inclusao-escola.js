/* js/db/seed-inclusao-escola.js — camada 2 da inclusão (E11b; PLANO §3.10, §5.6; MD §3.9; CTX §22): a escola
   organizando o apoio. Tabelas: apoios_estudante (o que ajuda no dia a dia), peis, pei_metas, pei_registros,
   atendimentos_aee, diario_casa_escola e indicadores_inclusao_escola (só agregados). adaptacoes começa vazia para
   atividades: a versão adaptada nasce quando o professor publica (CTX §22.7); só uma avaliação futura do 5º A traz a
   adaptação indicada, para a janela do professor (P7).
   Nenhum dado aqui diz por que alguém recebe apoio: só o apoio, a meta e o registro. Não há diagnóstico, CID, laudo
   nem nome de condição (CTX §22.4). Carregado por último e sem usar o gerador (ctx.rnd): a sequência dos outros seeds
   não se desloca. A Estudante 02 tem plano de apoio por definição da demonstração (PLANO §5.6), então o sorteio de
   seed-pessoas.js é sobrescrito aqui. */
(function (BFCO) {
  'use strict';
  BFCO.db.seeds = BFCO.db.seeds || [];
  BFCO.db.seeds.push(function (t, ctx) {
    var add = ctx.add, pad = ctx.pad;
    var EST = 'est-002', PERIODO = 'per-2026-3';
    var periodo = ctx.get('periodos', PERIODO), revisao = periodo && periodo.fim ? periodo.fim : '2026-10-02';

    /* ---- Estudante 02: plano de apoio garantido (não depende do sorteio) ---- */
    ctx.get('estudantes', EST).necessita_apoio = true;

    /* ---- Equipe e espaço do AEE na Horizonte ---- */
    // 14ª linha de salas da Horizonte: escolas.salas (seed-rede.js) já conta com ela; verificar.js confere a igualdade
    add('salas', { id: 'hz-srm', escola_id: 'hz', nome: 'Sala de recursos multifuncionais', capacidade: 8, tipo: 'recursos' });
    add('profissionais', { id: 'prof-aee-01', nome: 'Professor(a) AEE 01', funcao: 'professor_aee', carga_horaria: 30, vinculo: 'efetivo' });
    add('lotacoes', { id: 'lot-aee-01', profissional_id: 'prof-aee-01', escola_id: 'hz', funcao: 'professor_aee', inicio: '2025-02-03' });
    add('profissionais', { id: 'prof-pap-01', nome: 'Profissional de apoio 01', funcao: 'apoio_escolar', carga_horaria: 40, vinculo: 'contratado' });
    add('lotacoes', { id: 'lot-pap-01', profissional_id: 'prof-pap-01', escola_id: 'hz', funcao: 'apoio_escolar', inicio: '2025-02-03' });

    /* ---- Estudantes da Horizonte com plano de apoio, na ordem do cadastro ---- */
    var turmaDe = {};
    ctx.onde('matriculas', { situacao: 'ativa' }).forEach(function (m) { turmaDe[m.estudante_id] = ctx.get('turmas', m.turma_id); });
    var comPlano = ctx.onde('estudantes').filter(function (e) { return e.necessita_apoio && turmaDe[e.id] && turmaDe[e.id].escola_id === 'hz'; });

    /* ---- Apoios: orientações práticas, escritas como "o que ajuda" ---- */
    var nApoio = 0;
    function apoio(estId, categoria, orientacao) { nApoio++; add('apoios_estudante', { id: 'apo-' + pad(nApoio, 3), estudante_id: estId, categoria: categoria, orientacao: orientacao }); }
    apoio(EST, 'rotina', 'Avisar antes de mudar de atividade.');
    apoio(EST, 'sensorial', 'Fone de proteção auditiva disponível na sala.');
    apoio(EST, 'leitura', 'Enunciado curto, com pictogramas.');
    apoio(EST, 'comunicacao', 'Pausa combinada com sinal: ela mostra o cartão e descansa por 5 minutos.');
    var GERAIS = [
      ['atencao', 'Dar uma instrução de cada vez e conferir se ficou claro.'],
      ['visao', 'Material com letra ampliada e bom contraste.'],
      ['audicao', 'Falar de frente, com o rosto visível, e escrever os avisos no quadro.'],
      ['mobilidade', 'Lugar de fácil acesso na sala e mais tempo nos deslocamentos.'],
      ['leitura', 'Enunciados curtos e mais tempo nas atividades de leitura.'],
      ['rotina', 'Avisar com antecedência as mudanças na rotina.'],
      ['altas_habilidades', 'Oferecer desafios de aprofundamento ao terminar a atividade.'],
      ['comunicacao', 'Combinar um sinal para pedir ajuda.'],
      ['sensorial', 'Oferecer um lugar mais silencioso nas atividades de concentração.']
    ];
    var outros = comPlano.filter(function (e) { return e.id !== EST; });
    outros.forEach(function (e, i) {
      var a = GERAIS[i % GERAIS.length], b = GERAIS[(i * 2 + 4) % GERAIS.length];
      apoio(e.id, a[0], a[1]);
      if (b[0] !== a[0] && i % 3 !== 2) { apoio(e.id, b[0], b[1]); }
    });

    /* ---- PEI da Estudante 02: vigente no 3º bimestre, 3 metas com evolução ---- */
    add('peis', { id: 'pei-001', estudante_id: EST, periodo_id: PERIODO, profissional_aee_id: 'prof-aee-01', situacao: 'vigente', revisao_em: revisao, familia_participou: true });
    var metas = [
      ['meta-01', 'comunicacao', 'Usar os cartões de comunicação ou a fala para pedir ajuda e pausa durante as aulas.', 'Pedir ajuda ou pausa com os cartões ou falando.', 'em_progresso', [
        ['2026-08-18', 'prof-aee-01', 'Conheceu o cartão "Preciso de pausa" no AEE e treinou o uso.', 'manteve'],
        ['2026-08-28', 'prof-01', 'Usou o cartão de pausa em sala duas vezes na semana, sem lembrete.', 'avancou'],
        ['2026-09-10', 'prof-01', 'Pediu ajuda falando, em uma atividade de Matemática.', 'avancou']]],
      ['meta-02', 'autonomia', 'Seguir a rotina visual do dia e fazer as trocas de atividade com um aviso prévio.', 'Seguir a rotina do dia olhando os desenhos.', 'em_progresso', [
        ['2026-08-20', 'prof-01', 'Consulta a rotina visual no começo da aula, com lembrete.', 'manteve'],
        ['2026-09-03', 'prof-01', 'Fez as trocas de atividade com aviso de 5 minutos, sem sair da sala.', 'avancou'],
        ['2026-09-11', 'prof-aee-01', 'Soube da troca de horário da próxima semana e precisou de apoio para aceitar a mudança.', 'precisa_apoio']]],
      ['meta-03', 'leitura_escrita', 'Ler enunciados curtos com apoio de pictogramas e responder com frases próprias.', 'Ler textos curtos com desenhos e responder com as próprias palavras.', 'iniciada', [
        ['2026-08-25', 'prof-aee-01', 'Lê enunciados de uma frase com pictogramas.', 'manteve'],
        ['2026-09-10', 'prof-aee-01', 'Leu três enunciados curtos e respondeu dois com as próprias palavras.', 'avancou']]]
    ];
    var nReg = 0;
    metas.forEach(function (m, i) {
      add('pei_metas', { id: m[0], pei_id: 'pei-001', ordem: i + 1, area: m[1], descricao: m[2], descricao_simples: m[3], situacao: m[4] });
      m[5].forEach(function (r) { nReg++; add('pei_registros', { id: 'peir-' + pad(nReg, 3), meta_id: m[0], autor_id: r[1], data: r[0], texto: r[2], evolucao: r[3] }); });
    });

    /* ---- Demais estudantes com plano de apoio: PEI vigente ou em elaboração, sem metas detalhadas na demonstração ---- */
    outros.forEach(function (e, i) {
      var vigente = i % 2 === 0;
      add('peis', { id: 'pei-' + pad(i + 2, 3), estudante_id: e.id, periodo_id: PERIODO, profissional_aee_id: 'prof-aee-01', situacao: vigente ? 'vigente' : 'em_elaboracao', revisao_em: vigente ? revisao : null, familia_participou: vigente });
    });

    /* ---- AEE no contraturno, na sala de recursos multifuncionais ---- */
    var nAee = 0;
    function aee(estId, dia, inicio, fim) { nAee++; add('atendimentos_aee', { id: 'aee-' + pad(nAee, 3), estudante_id: estId, profissional_id: 'prof-aee-01', sala_id: 'hz-srm', dia_semana: dia, inicio: inicio, fim: fim }); }
    aee(EST, 2, '13:30', '14:20');
    aee(EST, 4, '13:30', '14:20');
    // Os demais com PEI vigente: quem estuda de manhã é atendido à tarde, e o contrário. Horários em sequência, sem choque.
    var TARDE = [[1, '13:30', '14:20'], [3, '13:30', '14:20'], [5, '13:30', '14:20'], [2, '14:30', '15:20'], [4, '14:30', '15:20'], [1, '14:30', '15:20'], [3, '14:30', '15:20'], [5, '14:30', '15:20']];
    var MANHA = [[1, '08:00', '08:50'], [3, '08:00', '08:50'], [5, '08:00', '08:50'], [2, '08:00', '08:50'], [4, '08:00', '08:50'], [1, '09:00', '09:50'], [3, '09:00', '09:50'], [5, '09:00', '09:50'], [2, '09:00', '09:50'], [4, '09:00', '09:50']];
    var iT = 0, iM = 0;
    outros.forEach(function (e, i) {
      if (i % 2 !== 0) { return; }
      var deManha = turmaDe[e.id].turno === 'manha', s = deManha ? TARDE[iT++ % TARDE.length] : MANHA[iM++ % MANHA.length];
      aee(e.id, s[0], s[1], s[2]);
    });

    /* ---- Diário casa–escola da Estudante 02: semana anterior, dos dois lados (07/09 foi feriado) ---- */
    [['2026-09-08', 'familia', 'resp-002', 'bem', 'bem', 'tranquilo', 'Dormiu bem e tomou café. Foi animada para a escola.'],
     ['2026-09-08', 'escola', 'prof-01', null, 'bem', 'tranquilo', 'Seguiu a rotina visual o dia todo. Pediu pausa uma vez, com o cartão.'],
     ['2026-09-09', 'familia', 'resp-002', 'regular', 'regular', 'agitado', 'Acordou cedo demais e comeu pouco. Pode precisar de mais pausas hoje.'],
     ['2026-09-09', 'escola', 'prof-01', null, 'bem', 'agitado', 'Usou o fone no recreio e fez duas pausas. Depois voltou e terminou a atividade.'],
     ['2026-09-10', 'escola', 'prof-aee-01', null, 'bem', 'tranquilo', 'No AEE, leu três enunciados com pictogramas. Respondeu dois com as próprias palavras.'],
     ['2026-09-11', 'familia', 'resp-002', 'bem', 'bem', 'tranquilo', 'Contou em casa sobre o passeio da próxima semana. Está tranquila com a mudança.']].forEach(function (r, i) {
      add('diario_casa_escola', { id: 'dce-' + pad(i + 1, 3), estudante_id: EST, data: r[0], autor_tipo: r[1], autor_id: r[2], sono: r[3], alimentacao: r[4], dia: r[5], texto: r[6] });
    });

    /* ---- Adaptação indicada na próxima avaliação do 5º A (só a janela do professor mostra) ---- */
    add('adaptacoes', { id: 'adp-001', ref_tabela: 'avaliacoes', ref_id: 'ava-013', estudante_id: EST, tipos: ['tempo_extra', 'enunciado_audio'], texto_adaptado: null });

    /* ---- Indicadores de inclusão por escola: só agregados. A Horizonte é contada a partir dos registros acima;
           as demais ficam em cerca de 4% das matrículas. Em cada item de acessibilidade, ao menos uma unidade com "falta" ---- */
    var CATEGORIAS = ['comunicacao', 'rotina', 'sensorial', 'leitura', 'visao', 'audicao', 'mobilidade', 'atencao', 'altas_habilidades'];
    var PESO = { comunicacao: 0.3, rotina: 0.28, sensorial: 0.18, leitura: 0.34, visao: 0.06, audicao: 0.07, mobilidade: 0.08, atencao: 0.32, altas_habilidades: 0.08 };
    var porTipoHz = {}, idsPlano = {};
    comPlano.forEach(function (e) { idsPlano[e.id] = true; });
    CATEGORIAS.forEach(function (c) {
      var vistos = {};
      ctx.onde('apoios_estudante', { categoria: c }).forEach(function (a) { if (idsPlano[a.estudante_id]) { vistos[a.estudante_id] = true; } });
      porTipoHz[c] = Object.keys(vistos).length;
    });
    var emAeeHz = {};
    ctx.onde('atendimentos_aee').forEach(function (a) { emAeeHz[a.estudante_id] = true; });
    function porTipo(n) { var o = {}; CATEGORIAS.forEach(function (c) { o[c] = Math.round(n * PESO[c]); }); return o; }
    // escola, estudantes com plano, em AEE, salas de recursos, profissionais de apoio, intérpretes de Libras, vagas de transporte adaptado, rampa, banheiro, piso tátil, sinalização
    [['au', 13, 8, 1, 1, 0, 4, 'tem', 'falta', 'falta', 'tem'],
     ['cm', 20, 13, 1, 2, 1, 6, 'tem', 'tem', 'tem', 'falta'],
     ['hz', comPlano.length, Object.keys(emAeeHz).length, 1, 1, 0, 4, 'tem', 'tem', 'falta', 'tem'],
     ['ip', 19, 12, 1, 2, 0, 4, 'tem', 'tem', 'falta', 'tem'],
     ['jt', 24, 15, 2, 3, 1, 8, 'tem', 'tem', 'tem', 'tem'],
     ['mr', 28, 17, 2, 3, 1, 8, 'tem', 'tem', 'tem', 'tem'],
     ['nc', 6, 3, 0, 1, 0, 3, 'falta', 'falta', 'falta', 'falta'],
     ['pv', 9, 5, 0, 1, 0, 2, 'tem', 'tem', 'falta', 'falta']].forEach(function (l) {
      add('indicadores_inclusao_escola', { id: 'iinc-' + l[0], escola_id: l[0], estudantes_plano_apoio: l[1], estudantes_aee: l[2], por_tipo_apoio: l[0] === 'hz' ? porTipoHz : porTipo(l[1]),
        salas_recursos: l[3], profissionais_apoio: l[4], interpretes_libras: l[5], vagas_transporte_adaptado: l[6],
        acessibilidade: { rampa: l[7], banheiro_adaptado: l[8], piso_tatil: l[9], sinalizacao: l[10] } });
    });
  });
})(window.BFCO);
