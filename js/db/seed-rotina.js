/* js/db/seed-rotina.js — rotina pedagógica do currículo oficial (PLANO §5.3, §5.4; MD §3.3, §3.4 eventos):
   aulas do 3º bimestre do 5º A e 5º B (gerado), frequências (gerado; hoje fica sem registro até o professor salvar),
   justificativas, atividades seed e entregas, avaliações e notas, materiais, registros pedagógicos, portfólio e eventos. */
(function (BFCO) {
  'use strict';
  BFCO.db.seeds = BFCO.db.seeds || [];
  BFCO.db.seeds.push(function (t, ctx) {
    var add = ctx.add, rnd = ctx.rnd, pad = ctx.pad, D = ctx.datas, HOJE = ctx.HOJE;
    var periodo3 = D.BIMESTRES[2];

    var conteudos = {
      lp: ['Leitura e interpretação de fábulas', 'Produção de texto: narrativa', 'Ortografia: uso do h e do ch', 'Gêneros textuais: carta e bilhete', 'Pontuação e parágrafos', 'Leitura compartilhada'],
      mat: ['Frações: leitura e representação', 'Frações equivalentes', 'Operações com números naturais', 'Medidas de comprimento', 'Resolução de problemas', 'Figuras geométricas planas'],
      cie: ['Ciclo da água', 'Sistema Solar: observação do céu', 'Alimentação e nutrientes', 'Estados físicos da matéria'],
      his: ['A história do bairro e da cidade', 'Povos e culturas do Brasil', 'Fontes históricas', 'Linha do tempo'],
      geo: ['Mapas e legendas', 'Paisagem urbana e rural', 'Orientação e pontos cardeais', 'Água e relevo'],
      art: ['Formas geométricas na arte', 'Cores primárias e secundárias', 'Artes visuais: colagem', 'Música e ritmo'],
      edf: ['Jogos cooperativos', 'Circuito motor', 'Brincadeiras tradicionais', 'Alongamento e respiração'],
      ing: ['Greetings and numbers', 'Colors and shapes', 'Days of the week', 'Family vocabulary']
    };

    /* ---- Aulas do 3º bimestre (27/07 até hoje) para 5º A e 5º B, seguindo os horários ---- */
    var dias = D.diasLetivos(periodo3.inicio, HOJE);
    var aulasPorDia = {};   // turmaId → data → [aulaIds]
    var contAula = 0;
    ['hz-5a', 'hz-5b'].forEach(function (turmaId) {
      aulasPorDia[turmaId] = {};
      var horarios = ctx.onde('horarios', { turma_id: turmaId }).sort(function (a, b) { return a.dia_semana - b.dia_semana || a.ordem - b.ordem; });
      var tds = {};
      ctx.onde('turma_disciplinas', { turma_id: turmaId }).forEach(function (td) { tds[td.disciplina_id] = td.profissional_id; });
      var indiceConteudo = {};
      dias.forEach(function (data) {
        var ds = D.diaSemana(data);
        aulasPorDia[turmaId][data] = [];
        horarios.filter(function (h) { return h.dia_semana === ds; }).forEach(function (h) {
          contAula++;
          var disc = h.disciplina_id;
          indiceConteudo[disc] = (indiceConteudo[disc] || 0) + 1;
          var lista = conteudos[disc];
          var hoje = data === HOJE;
          var id = 'aula-' + pad(contAula, 4);
          add('aulas', {
            id: id, turma_id: turmaId, disciplina_id: disc, profissional_id: tds[disc], data: data, ordem: h.ordem,
            conteudo: hoje ? '' : lista[(indiceConteudo[disc] - 1) % lista.length],
            observacao: '', diario_situacao: hoje ? 'pendente' : 'salvo'
          });
          aulasPorDia[turmaId][data].push(id);
        });
      });
    });

    /* ---- Frequências: ausência por dia (vale para todas as aulas do dia); ≈95% de presença.
            Estudante 01: 2 ausências no bimestre, 1 justificada. Hoje: sem registro (chamada pendente). ---- */
    var diasPassados = dias.filter(function (d) { return d < HOJE; });
    var contFrq = 0;
    add('justificativas', { id: 'jus-001', estudante_id: 'est-001', responsavel_id: 'resp-001', data: '2026-08-19', motivo: 'Compromisso familiar informado pela família', situacao: 'aceita' });
    ['hz-5a', 'hz-5b'].forEach(function (turmaId) {
      var estudantes = ctx.onde('matriculas', { turma_id: turmaId }).map(function (m) { return m.estudante_id; });
      estudantes.forEach(function (estId) {
        var ausentes = {};
        if (estId === 'est-001') { ausentes['2026-08-19'] = 'justificada'; ausentes['2026-09-03'] = 'ausente'; }
        else {
          diasPassados.forEach(function (d) { if (rnd.chance(0.05)) { ausentes[d] = rnd.chance(0.25) ? 'justificada' : 'ausente'; } });
        }
        diasPassados.forEach(function (data) {
          var sit = ausentes[data] || 'presente';
          aulasPorDia[turmaId][data].forEach(function (aulaId) {
            contFrq++;
            add('frequencias', { id: 'frq-' + pad(contFrq, 5), aula_id: aulaId, estudante_id: estId, situacao: sit, justificativa_id: (estId === 'est-001' && sit === 'justificada') ? 'jus-001' : null });
          });
        });
      });
    });
    // Justificativas pendentes do dashboard (3 em análise) + uma enviada
    add('justificativas', { id: 'jus-002', estudante_id: 'est-007', responsavel_id: 'resp-007', data: '2026-09-10', motivo: 'Motivo informado pela família (registro restrito)', situacao: 'em_analise' });
    add('justificativas', { id: 'jus-003', estudante_id: 'est-031', responsavel_id: 'resp-031', data: '2026-09-11', motivo: 'Motivo informado pela família (registro restrito)', situacao: 'em_analise' });
    add('justificativas', { id: 'jus-004', estudante_id: 'est-052', responsavel_id: 'resp-052', data: '2026-09-11', motivo: 'Motivo informado pela família (registro restrito)', situacao: 'em_analise' });

    /* ---- Atividades seed do 5º A: 6 publicadas, 1 rascunho, 1 agendada ---- */
    var atividades = [
      ['atv-001', 'lp', 'leitura', 'Leitura compartilhada: fábulas', 'Ler a fábula escolhida em casa e anotar no caderno a moral da história com as próprias palavras.', '2026-09-08T08:10', '2026-09-14', 'publicada', 'fabulas-selecao.pdf'],
      ['atv-002', 'mat', 'tarefa', 'Lista de frações', 'Resolver os 10 exercícios da lista sobre frações equivalentes. Mostrar o raciocínio em cada item.', '2026-09-09T07:55', '2026-09-16', 'publicada', 'lista-fracoes-5ano.pdf'],
      ['atv-003', 'cie', 'projeto', 'Observação do céu: registro de uma semana', 'Observar o céu ao anoitecer por 5 dias e registrar, com desenho ou frase, o que foi visto.', '2026-09-04T09:00', '2026-09-21', 'publicada', null],
      ['atv-004', 'his', 'trabalho', 'Linha do tempo da nossa escola', 'Montar uma linha do tempo com 5 acontecimentos da história da escola, a partir do texto lido em aula.', '2026-08-17T08:00', '2026-08-28', 'publicada', 'roteiro-linha-do-tempo.pdf'],
      ['atv-005', 'geo', 'tarefa', 'Mapas e legendas', 'Criar a legenda do mapa entregue em aula, usando os símbolos combinados.', '2026-08-26T10:00', '2026-09-04', 'publicada', null],
      ['atv-006', 'art', 'projeto', 'Composição com formas geométricas', 'Criar uma composição em papel usando ao menos quatro formas geométricas diferentes.', '2026-08-31T08:30', '2026-09-11', 'publicada', null],
      ['atv-007', 'mat', 'tarefa', 'Desafios de lógica', 'Rascunho: desafios para a semana de 21/09.', null, null, 'rascunho', null],
      ['atv-008', 'lp', 'trabalho', 'Produção de texto: carta ao leitor', 'Escrever uma carta apresentando o livro preferido a um colega.', '2026-09-21T08:00', '2026-09-28', 'agendada', null]
    ];
    atividades.forEach(function (a) {
      add('atividades', {
        id: a[0], turma_id: 'hz-5a', disciplina_id: a[1], profissional_id: 'prof-01', tipo: a[2], titulo: a[3], descricao: a[4],
        publicada_em: a[5], prazo: a[6], situacao: a[7], anexo_ficticio: a[8], visivel_familia: true, visivel_estudante: true
      });
    });
    // Eventos de prazo das atividades publicadas (mesma regra da publicação em runtime: PLANO §1.7)
    atividades.filter(function (a) { return a[7] === 'publicada'; }).forEach(function (a, i) {
      add('eventos', {
        id: 'evt-atv-' + pad(i + 1, 2), escopo: 'turma', escola_id: 'hz', turma_id: 'hz-5a', tipo: 'entrega', titulo: 'Entrega: ' + a[3],
        descricao: ctx.get('disciplinas', a[1]).nome + ' · 5º ano A', inicio: a[6] + 'T23:59', fim: null, local: null, publico: 'todos', atividade_id: a[0]
      });
    });

    /* ---- Entregas das atividades publicadas (5º A). Estudante 01: uma pendente (a leitura, prazo hoje) ---- */
    var est5a = ctx.onde('matriculas', { turma_id: 'hz-5a' }).map(function (m) { return m.estudante_id; });
    var contEnt = 0;
    atividades.filter(function (a) { return a[7] === 'publicada'; }).forEach(function (a) {
      var prazoPassado = a[6] < HOJE;
      est5a.forEach(function (estId) {
        contEnt++;
        var sit, quando;
        if (estId === 'est-001') {
          // a leitura (prazo hoje) fica pendente; frações e observação do céu já entregues; as anteriores devolvidas
          sit = a[0] === 'atv-001' ? 'pendente' : ((a[0] === 'atv-002' || a[0] === 'atv-003') ? 'entregue' : 'devolvida');
        } else if (prazoPassado) {
          var r = rnd.proximo();
          sit = r < 0.72 ? 'devolvida' : (r < 0.86 ? 'entregue' : (r < 0.94 ? 'em_revisao' : 'atrasada'));
        } else {
          sit = rnd.chance(a[0] === 'atv-001' ? 0.6 : 0.3) ? 'entregue' : 'pendente';
        }
        quando = sit === 'pendente' ? null : (prazoPassado ? a[6] + 'T' + pad(rnd.inteiro(8, 17), 2) + ':' + pad(rnd.inteiro(0, 59), 2) : D.somarDias(HOJE, -rnd.inteiro(0, 3)) + 'T' + pad(rnd.inteiro(8, 20), 2) + ':' + pad(rnd.inteiro(0, 59), 2));
        add('entregas', {
          id: 'ent-' + pad(contEnt, 4), atividade_id: a[0], estudante_id: estId, situacao: sit,
          devolutiva: sit === 'devolvida' ? rnd.escolher(['Muito bem! Continue assim.', 'Bom trabalho. Reveja o item 3.', 'Parabéns pela organização.', 'Ótima leitura. Capriche na letra.']) : null,
          atualizada_em: quando
        });
      });
    });

    /* ---- Avaliações (5º A nos três bimestres; 5º B no 3º) e notas do 5º A ---- */
    var contAva = 0, contNota = 0;
    var discsAval = ['lp', 'mat', 'cie', 'his', 'geo'];
    var datasAval = { 'per-2026-1': '2026-04-1', 'per-2026-2': '2026-06-2', 'per-2026-3': '2026-09-' };
    D.BIMESTRES.slice(0, 3).forEach(function (per) {
      discsAval.forEach(function (disc, i) {
        contAva++;
        var id = 'ava-' + pad(contAva, 3);
        var data = per.id === 'per-2026-3' ? ['2026-09-01', '2026-09-10', '2026-09-22', '2026-09-24', '2026-09-29'][i] : datasAval[per.id] + (i + 3);
        var publicada = data < HOJE;
        add('avaliacoes', { id: id, turma_id: 'hz-5a', disciplina_id: disc, periodo_id: per.id, titulo: 'Avaliação de ' + ctx.get('disciplinas', disc).nome + ' · ' + per.nome, data: data, peso: 1, publicada_familia: publicada });
        if (publicada) {
          est5a.forEach(function (estId) {
            contNota++;
            var v = Math.min(10, Math.max(4, rnd.decimal(5.5, 10.4, 1)));
            if (estId === 'est-001') { v = Math.min(10, rnd.decimal(7.5, 9.8, 1)); }
            add('notas', { id: 'nota-' + pad(contNota, 4), avaliacao_id: id, estudante_id: estId, valor: v, devolutiva: v >= 9 ? 'Excelente desempenho.' : (v < 6 ? 'Vamos retomar o conteúdo juntos.' : null) });
          });
        }
      });
    });
    ['lp', 'mat', 'cie', 'his', 'geo'].forEach(function (disc, i) {
      contAva++;
      add('avaliacoes', { id: 'ava-' + pad(contAva, 3), turma_id: 'hz-5b', disciplina_id: disc, periodo_id: 'per-2026-3', titulo: 'Avaliação de ' + ctx.get('disciplinas', disc).nome + ' · 3º bimestre', data: ['2026-09-02', '2026-09-11', '2026-09-23', '2026-09-25', '2026-09-30'][i], peso: 1, publicada_familia: false });
    });
    // E9b: avaliação já aplicada no 5º A, ainda sem notas e não publicada: é a que o professor lança e publica no P7.
    // Sem notas geradas, para não deslocar a sequência do gerador determinístico.
    add('avaliacoes', { id: 'ava-021', turma_id: 'hz-5a', disciplina_id: 'geo', periodo_id: 'per-2026-3', titulo: 'Trabalho avaliativo: Mapas e legendas · 3º bimestre', data: '2026-09-04', peso: 1, publicada_familia: false });
    // Eventos de avaliação futuros do 5º A (22/09 Ciências está na agenda à mão, PLANO §5.3)
    add('eventos', { id: 'evt-ava-cie', escopo: 'turma', escola_id: 'hz', turma_id: 'hz-5a', tipo: 'prova', titulo: 'Avaliação de Ciências', descricao: '3º bimestre · Ciclo da água e Sistema Solar', inicio: '2026-09-22T08:00', fim: '2026-09-22T09:30', local: 'Sala 5', publico: 'todos', atividade_id: null });

    /* ---- Materiais de apoio do 5º A (todos fictícios; sem link externo) ---- */
    [['lp', 'Seleção de fábulas para leitura', 'pdf', 'Coletânea com 6 fábulas curtas usada nas aulas de leitura.', '2026-09-08'],
     ['mat', 'Frações no dia a dia', 'texto', 'Texto de apoio com exemplos de frações em receitas e medidas.', '2026-09-09'],
     ['mat', 'Vídeo: frações equivalentes', 'video', 'Vídeo ilustrativo produzido para a demonstração (sem conteúdo de terceiros).', '2026-09-09'],
     ['cie', 'Guia de observação do céu', 'pdf', 'Como registrar o que vemos ao anoitecer.', '2026-09-04'],
     ['his', 'Nossa escola em imagens ilustrativas', 'texto', 'Texto com a linha do tempo da escola fictícia.', '2026-08-17'],
     ['geo', 'Símbolos de legenda', 'pdf', 'Tabela de símbolos combinados em aula.', '2026-08-26'],
     ['art', 'Formas geométricas na arte', 'texto', 'Referências de obras com formas geométricas (descrição textual).', '2026-08-31'],
     ['ing', 'Days of the week', 'link', 'Link autorizado pela escola (ilustrativo, sem endereço real).', '2026-09-02']]
      .forEach(function (m, i) { add('materiais', { id: 'matl-' + pad(i + 1, 3), turma_id: 'hz-5a', disciplina_id: m[0], titulo: m[1], tipo: m[2], descricao: m[3], publicado_em: m[4] }); });

    /* ---- Registros pedagógicos (genéricos, restritos) e portfólio ---- */
    [['est-003', 'prof-01', 'observacao', 'Acompanhamento de leitura em andamento. Registro restrito.', '2026-08-25'],
     ['est-010', 'prof-coord-01', 'apoio', 'Plano de apoio combinado com a família. Registro restrito.', '2026-08-28'],
     ['est-017', 'prof-01', 'encaminhamento', 'Encaminhamento à coordenação para acompanhamento. Registro restrito.', '2026-09-02'],
     ['est-001', 'prof-01', 'observacao', 'Participação ativa nas atividades de leitura. Registro restrito.', '2026-09-08']]
      .forEach(function (r, i) { add('registros_pedagogicos', { id: 'reg-' + pad(i + 1, 3), estudante_id: r[0], autor_id: r[1], tipo: r[2], texto: r[3], data: r[4], restrito: true }); });
    add('portfolio_itens', { id: 'port-001', estudante_id: 'est-001', titulo: 'Composição com formas geométricas', origem: 'atividade', ref_id: 'atv-006', data: '2026-09-11' });
    add('portfolio_itens', { id: 'port-002', estudante_id: 'est-001', titulo: 'Minha primeira sequência de passos', origem: 'academy', ref_id: 'am-004', data: '2026-08-24' });
    add('portfolio_itens', { id: 'port-003', estudante_id: 'est-em-01', titulo: 'Projeto: apresentação pessoal para uma vaga', origem: 'academy', ref_id: 'am-002', data: '2026-08-28' });
    add('portfolio_itens', { id: 'port-004', estudante_id: 'est-em-01', titulo: 'Mapa de uma rotina digital (em andamento)', origem: 'academy', ref_id: 'am-001', data: '2026-09-10' });

    /* ---- Eventos à mão (PLANO §5.3) ---- */
    var eventos = [
      ['evt-001', 'escola', 'hz', null, 'reuniao', 'Reunião pedagógica', 'Planejamento da semana e alinhamento do conselho de classe.', '2026-09-14T08:00', '2026-09-14T09:00', 'Sala dos professores', 'equipe'],
      ['evt-002', 'turma', 'hz', 'hz-5a', 'evento', 'Atividade de leitura', 'Leitura compartilhada das fábulas na biblioteca.', '2026-09-14T10:00', '2026-09-14T10:50', 'Biblioteca', 'todos'],
      ['evt-003', 'escola', 'hz', null, 'atendimento', 'Atendimento às famílias', 'Horário de atendimento da coordenação às famílias, com agendamento.', '2026-09-14T14:00', '2026-09-14T17:00', 'Coordenação', 'familias'],
      ['evt-004', 'escola', 'hz', null, 'reuniao', 'Reunião de planejamento', 'Planejamento do 4º bimestre.', '2026-09-17T08:00', '2026-09-17T09:30', 'Sala dos professores', 'equipe'],
      ['evt-005', 'escola', 'hz', null, 'evento', 'Mostra de projetos da escola', 'Apresentação dos projetos das turmas às famílias. Confirme a presença pelo aplicativo.', '2026-09-18T09:00', '2026-09-18T11:30', 'Pátio e salas', 'familias'],
      ['evt-006', 'escola', 'hz', null, 'reuniao', 'Reunião de pais e mestres', 'Reunião do 3º bimestre com as famílias do 5º ano.', '2026-09-24T18:00', '2026-09-24T19:30', 'Sala 5', 'familias'],
      ['evt-007', 'escola', 'hz', null, 'evento', 'Semana da leitura', 'Atividades de leitura em todas as turmas.', '2026-09-28T07:00', '2026-10-02T17:30', 'Toda a escola', 'todos'],
      ['evt-008', 'rede', null, null, 'evento', 'Encerramento do 3º bimestre', 'Último dia letivo do 3º bimestre.', '2026-10-02T07:00', '2026-10-02T17:30', null, 'todos'],
      ['evt-009', 'escola', 'hz', null, 'conselho', 'Conselho de classe', 'Conselho de classe do 3º bimestre.', '2026-10-05T08:00', '2026-10-05T12:00', 'Sala dos professores', 'equipe'],
      ['evt-010', 'rede', null, null, 'feriado', 'Feriado: Nossa Senhora Aparecida', 'Não há aula.', '2026-10-12T00:00', '2026-10-12T23:59', null, 'todos'],
      ['evt-011', 'rede', null, null, 'feriado', 'Feriado: Independência do Brasil', 'Não houve aula.', '2026-09-07T00:00', '2026-09-07T23:59', null, 'todos'],
      ['evt-012', 'turma', 'hz', 'hz-5b', 'evento', 'Roda de leitura', 'Leitura compartilhada no 5º B.', '2026-09-15T14:00', '2026-09-15T14:50', 'Biblioteca', 'todos'],
      ['evt-013', 'escola', 'mr', null, 'prova', 'Simulado interno', 'Simulado das séries do ensino médio.', '2026-09-17T07:30', '2026-09-17T11:30', 'Salas do EM', 'estudantes'],
      ['evt-014', 'escola', 'mr', null, 'evento', 'Feira de profissões', 'Conversas com profissionais convidados; famílias bem-vindas.', '2026-09-25T09:00', '2026-09-25T12:00', 'Pátio', 'todos'],
      ['evt-015', 'turma', 'mr', 'mr-em2a', 'entrega', 'Entrega: Resenha do livro do bimestre', 'Língua Portuguesa · 2ª série EM A', '2026-09-23T23:59', null, null, 'todos'],
      ['evt-016', 'escola', 'hz', null, 'evento', 'Dia da família na escola', 'Atividades abertas às famílias.', '2026-08-22T09:00', '2026-08-22T12:00', 'Pátio', 'familias'],
      ['evt-017', 'escola', 'hz', null, 'reuniao', 'Reunião pedagógica', 'Avaliação do primeiro mês do bimestre.', '2026-08-31T08:00', '2026-08-31T09:00', 'Sala dos professores', 'equipe']
    ];
    eventos.forEach(function (e) {
      add('eventos', { id: e[0], escopo: e[1], escola_id: e[2], turma_id: e[3], tipo: e[4], titulo: e[5], descricao: e[6], inicio: e[7], fim: e[8], local: e[9], publico: e[10], atividade_id: null });
    });
  });
})(window.BFCO);
