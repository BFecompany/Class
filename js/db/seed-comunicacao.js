/* js/db/seed-comunicacao.js — comunicados e leituras, conversas e mensagens institucionais, reuniões, notificações
   iniciais, galeria (sem fotos), autorizações e solicitações de documentos (PLANO §5.3; MD §3.4).
   Mensagens só por canais institucionais com registro; a conversa do estudante é só com o professor da própria
   disciplina (CLAUDE.md regra 6; PLANO §8.1 P12). */
(function (BFCO) {
  'use strict';
  BFCO.db.seeds = BFCO.db.seeds || [];
  BFCO.db.seeds.push(function (t, ctx) {
    var add = ctx.add, rnd = ctx.rnd, pad = ctx.pad, D = ctx.datas, HOJE = ctx.HOJE;

    /* ---- Comunicados ---- */
    var comunicados = [
      ['com-001', 'escola', 'hz', null, 'familias', 'evento', 'Mostra de projetos da escola: confirme a presença', 'Na sexta-feira, 18/09, das 9h às 11h30, as turmas apresentam seus projetos às famílias. Pedimos a confirmação de presença pelo aplicativo até quarta-feira.', '2026-09-10T17:30', true, 'prof-dir-01'],
      ['com-002', 'escola', 'hz', null, 'familias', 'servico', 'Cardápio da semana publicado', 'O cardápio de 14 a 16/09 já está disponível em Merenda. Os dias restantes serão publicados após revisão da nutricionista.', '2026-09-11T16:00', false, 'prof-nutri-01'],
      ['com-003', 'escola', 'hz', null, 'familias', 'aviso', 'Reunião pedagógica na segunda-feira: aulas no horário normal', 'Na segunda-feira, 14/09, a direção e a coordenação estarão em reunião pedagógica das 8h às 9h. As aulas da manhã começam às 7h, no horário de sempre. O atendimento na secretaria escolar começa às 9h.', '2026-09-09T12:00', false, 'prof-coord-01'],
      ['com-004', 'rede', null, null, 'todos', 'aviso', 'Calendário: feriado de 12 de outubro', 'Não haverá aula em 12/10 em todas as unidades da rede. O 4º bimestre começa em 05/10.', '2026-09-08T10:00', false, 'prof-rede-01'],
      ['com-005', 'escola', 'hz', null, 'equipe', 'pedagogico', 'Formação continuada: inscrições abertas', 'Encontro de formação sobre avaliação formativa em 26/09. Inscrições com a coordenação.', '2026-09-07T09:00', false, 'prof-coord-01'],
      ['com-006', 'escola', 'mr', null, 'todos', 'evento', 'Feira de profissões em 25/09', 'Profissionais convidados conversam com as turmas do ensino médio. Famílias são bem-vindas.', '2026-09-11T11:00', false, 'prof-dir-08'],
      ['com-007', 'turma', 'hz', 'hz-5a', 'estudantes', 'pedagogico', 'Semana da leitura: escolha seu livro', 'De 28/09 a 02/10 teremos a Semana da leitura. Escolha um livro na biblioteca até sexta-feira.', '2026-09-11T10:30', false, 'prof-01'],
      ['com-008', 'escola', 'hz', null, 'familias', 'aviso', 'Atualização de dados cadastrais', 'Pedimos que as famílias confiram seus dados de contato na secretaria da escola até 30/09.', '2026-08-31T14:00', false, 'prof-sec-01']
    ];
    comunicados.forEach(function (c) {
      add('comunicados', { id: c[0], escopo: c[1], escola_id: c[2], turma_id: c[3], publico: c[4], categoria: c[5], titulo: c[6], corpo: c[7], publicado_em: c[8], agendado_para: null, requer_confirmacao: c[9], autor_id: c[10] });
    });
    // Leituras (gerado): responsáveis da Horizonte; Responsável 01 leu com-002 e com-003, ainda não confirmou com-001
    var responsaveis = ctx.onde('responsaveis').map(function (r) { return r.id; });
    var contLei = 0;
    ['com-001', 'com-002', 'com-003', 'com-008'].forEach(function (comId) {
      var com = ctx.get('comunicados', comId);
      responsaveis.forEach(function (respId) {
        if (respId === 'resp-001') {
          if (comId === 'com-001') { return; }
          contLei++;
          add('leituras_comunicado', { id: 'lei-' + pad(contLei, 4), comunicado_id: comId, responsavel_id: respId, lido_em: D.somarDias(D.soData(com.publicado_em), 1) + 'T19:12', confirmado: false });
          return;
        }
        if (rnd.chance(0.62)) {
          contLei++;
          var dia = D.somarDias(D.soData(com.publicado_em), rnd.inteiro(0, 3));
          if (dia > HOJE) { dia = HOJE; }
          add('leituras_comunicado', { id: 'lei-' + pad(contLei, 4), comunicado_id: comId, responsavel_id: respId, lido_em: dia + 'T' + pad(rnd.inteiro(7, 21), 2) + ':' + pad(rnd.inteiro(0, 59), 2), confirmado: com.requer_confirmacao ? rnd.chance(0.7) : false });
        }
      });
    });

    /* ---- Conversas e mensagens ---- */
    var conversas = [
      ['cnv-001', 'professor', 'hz', 'hz-5a', 'est-001', 'resp-001', 'prof-01', 'Dúvida sobre a atividade de leitura', 'respondida'],
      ['cnv-002', 'coordenacao', 'hz', null, 'est-001', 'resp-001', 'prof-coord-01', 'Solicitação de reunião', 'aberta'],
      ['cnv-003', 'secretaria_escolar', 'hz', null, 'est-001', 'resp-001', 'prof-sec-01', 'Declaração de matrícula', 'respondida'],
      ['cnv-004', 'professor', 'hz', 'hz-5a', 'est-002', 'resp-002', 'prof-01', 'Lista de frações', 'aberta'],
      ['cnv-005', 'estudante_professor', 'hz', 'hz-5a', 'est-001', null, 'prof-01', 'Dúvida sobre as frações equivalentes', 'respondida'],
      ['cnv-006', 'coordenacao', 'mr', null, 'est-em-01', 'resp-001', 'prof-coord-02', 'Horário do simulado', 'respondida'],
      ['cnv-007', 'professor', 'hz', 'hz-5a', 'est-005', 'resp-005', 'prof-01', 'Material de Ciências', 'encerrada']
    ];
    conversas.forEach(function (c) {
      add('conversas', { id: c[0], canal: c[1], escola_id: c[2], turma_id: c[3], estudante_id: c[4], responsavel_id: c[5], profissional_id: c[6], assunto: c[7], situacao: c[8] });
    });
    var mensagens = [
      ['cnv-001', 'responsavel', 'resp-001', 'Boa tarde, professora. A leitura das fábulas pode ser feita em qualquer livro ou precisa ser da seleção enviada?', '2026-09-09T18:20'],
      ['cnv-001', 'profissional', 'prof-01', 'Boa tarde! Pode ser qualquer fábula, mas a seleção em PDF tem textos curtos que ajudam. O importante é anotar a moral com as próprias palavras.', '2026-09-10T07:35'],
      ['cnv-001', 'responsavel', 'resp-001', 'Perfeito, obrigada!', '2026-09-10T07:50'],
      ['cnv-002', 'responsavel', 'resp-001', 'Bom dia. Gostaria de agendar uma conversa sobre o acompanhamento do Estudante 01 neste bimestre.', '2026-09-11T09:05'],
      ['cnv-002', 'profissional', 'prof-coord-01', 'Bom dia! Temos horário de atendimento às famílias na segunda-feira, 14/09, à tarde. Posso reservar 14h30?', '2026-09-11T11:40'],
      ['cnv-003', 'responsavel', 'resp-001', 'Olá. Preciso de uma declaração de matrícula do Estudante 01.', '2026-09-02T10:10'],
      ['cnv-003', 'profissional', 'prof-sec-01', 'Olá! A solicitação foi registrada. A declaração fica pronta em até 5 dias úteis e avisamos por aqui.', '2026-09-02T10:45'],
      ['cnv-003', 'profissional', 'prof-sec-01', 'A declaração está pronta para retirada na secretaria da escola.', '2026-09-08T15:20'],
      ['cnv-004', 'responsavel', 'resp-002', 'Professora, a lista de frações pode ser entregue na quinta-feira? Tivemos um imprevisto esta semana.', '2026-09-12T20:15'],
      ['cnv-005', 'estudante', 'est-001', 'Professora, eu não entendi o exercício 4 da lista. Como sei se duas frações são iguais?', '2026-09-10T16:40'],
      ['cnv-005', 'profissional', 'prof-01', 'Oi! Duas frações são equivalentes quando representam a mesma parte do inteiro. Divida ou multiplique o numerador e o denominador pelo mesmo número e compare. Amanhã retomamos em aula.', '2026-09-10T17:30'],
      ['cnv-005', 'estudante', 'est-001', 'Entendi, obrigado!', '2026-09-10T17:42'],
      ['cnv-006', 'responsavel', 'resp-001', 'Boa tarde. O simulado do dia 17 começa no horário normal?', '2026-09-11T14:00'],
      ['cnv-006', 'profissional', 'prof-coord-02', 'Boa tarde! Começa às 7h30, no horário normal de entrada. Termina às 11h30.', '2026-09-11T14:35'],
      ['cnv-007', 'responsavel', 'resp-005', 'O guia de observação do céu está disponível no aplicativo?', '2026-09-04T19:00'],
      ['cnv-007', 'profissional', 'prof-01', 'Sim, em Materiais da turma. Bom fim de semana!', '2026-09-05T08:10'],
      ['cnv-007', 'sistema', null, 'Conversa encerrada pela escola em 08/09/2026.', '2026-09-08T08:00']
    ];
    mensagens.forEach(function (m, i) {
      add('mensagens', { id: 'msg-' + pad(i + 1, 3), conversa_id: m[0], autor_tipo: m[1], autor_id: m[2], texto: m[3], enviada_em: m[4], simulada: false });
    });

    /* ---- Reuniões ---- */
    add('reunioes', { id: 'reu-001', escola_id: 'hz', responsavel_id: 'resp-001', profissional_id: 'prof-coord-01', estudante_id: 'est-001', inicio: '2026-09-14T14:30', situacao: 'solicitada' });
    add('reunioes', { id: 'reu-002', escola_id: 'hz', responsavel_id: 'resp-003', profissional_id: 'prof-01', estudante_id: 'est-003', inicio: '2026-09-17T11:30', situacao: 'confirmada' });
    add('reunioes', { id: 'reu-003', escola_id: 'hz', responsavel_id: 'resp-005', profissional_id: 'prof-01', estudante_id: 'est-005', inicio: '2026-09-03T11:30', situacao: 'realizada' });

    /* ---- Notificações iniciais (destinatário = pessoa representada pela persona) ---- */
    var ntf = [
      ['responsavel', 'resp-001', 'atividade', 'Nova atividade de Matemática: Lista de frações (prazo 16/09)', 'atividades', 'atv-002', '2026-09-09T07:56', false],
      ['responsavel', 'resp-001', 'comunicado', 'Mostra de projetos da escola: confirme a presença', 'comunicados', 'com-001', '2026-09-10T17:31', false],
      ['responsavel', 'resp-001', 'mensagem', 'Coordenação 01 respondeu: Solicitação de reunião', 'conversas', 'cnv-002', '2026-09-11T11:41', false],
      ['responsavel', 'resp-001', 'documento', 'Declaração de matrícula pronta para retirada', 'solicitacoes_documentos', 'sol-001', '2026-09-08T15:21', true],
      ['responsavel', 'resp-001', 'evento', 'Atendimento às famílias hoje, 14h às 17h', 'eventos', 'evt-003', '2026-09-14T07:00', false],
      ['responsavel', 'resp-001', 'mensagem', 'Coordenação 02 respondeu: Horário do simulado', 'conversas', 'cnv-006', '2026-09-11T14:36', true],
      ['estudante', 'est-001', 'atividade', 'Lista de frações: prazo quarta-feira, 16/09', 'atividades', 'atv-002', '2026-09-09T07:56', false],
      ['estudante', 'est-001', 'comunicado', 'Semana da leitura: escolha seu livro', 'comunicados', 'com-007', '2026-09-11T10:31', false],
      ['estudante', 'est-001', 'mensagem', 'Professor(a) 01 respondeu sua dúvida sobre frações', 'conversas', 'cnv-005', '2026-09-10T17:31', true],
      ['estudante', 'est-em-01', 'academy', 'Falta uma etapa para concluir Princípios de tecnologia', 'academy_matriculas', 'am-001', '2026-09-12T10:00', false],
      ['estudante', 'est-em-01', 'evento', 'Simulado interno na quinta-feira, 17/09, às 7h30', 'eventos', 'evt-013', '2026-09-11T11:05', false],
      ['profissional', 'prof-01', 'mensagem', 'Responsável 02 enviou mensagem: Lista de frações', 'conversas', 'cnv-004', '2026-09-12T20:16', false],
      ['profissional', 'prof-01', 'evento', 'Reunião com Responsável 03 confirmada para 17/09, 11h30', 'reunioes', 'reu-002', '2026-09-11T09:00', false],
      ['profissional', 'prof-01', 'frequencia', 'Diário de hoje do 5º ano A ainda não foi salvo', 'turmas', 'hz-5a', '2026-09-14T07:30', false],
      ['profissional', 'prof-dir-01', 'documento', '6 solicitações de documentos aguardam atendimento', 'pendencias_escola', 'pen-01', '2026-09-14T07:00', false],
      ['profissional', 'prof-dir-01', 'evento', 'Chamado bloqueado: aguardando material (cobertura da quadra)', 'chamados', 'cham-008', '2026-09-11T16:00', false],
      ['profissional', 'prof-rede-01', 'evento', '3 movimentações de matrícula a revisar', 'movimentacoes', 'mov-11', '2026-09-10T09:00', false],
      ['profissional', 'prof-rede-01', 'evento', 'Plano de ação em atenção: frequência nas unidades rurais', 'planos_acao', 'pla-01', '2026-09-08T10:00', false]
    ];
    ntf.forEach(function (n, i) {
      add('notificacoes', { id: 'ntf-' + pad(i + 1, 3), destinatario_tipo: n[0], destinatario_id: n[1], tipo: n[2], titulo: n[3], ref_tabela: n[4], ref_id: n[5], criada_em: n[6], lida: n[7] });
    });

    /* ---- Galeria (sem fotos: blocos neutros), autorizações, solicitações de documentos ---- */
    add('galeria_albuns', { id: 'alb-001', escola_id: 'hz', evento_id: 'evt-016', titulo: 'Dia da família na escola', publico: 'escola', turma_id: null, fotos_qtd: 12, situacao: 'publicado' });
    add('galeria_albuns', { id: 'alb-002', escola_id: 'hz', evento_id: 'evt-002', titulo: 'Atividade de leitura · 5º ano A', publico: 'turma', turma_id: 'hz-5a', fotos_qtd: 6, situacao: 'em_moderacao' });
    add('galeria_albuns', { id: 'alb-003', escola_id: 'hz', evento_id: null, titulo: 'Semana da leitura 2025', publico: 'escola', turma_id: null, fotos_qtd: 18, situacao: 'arquivado' });

    add('autorizacoes', { id: 'aut-001', evento_id: 'evt-005', estudante_id: 'est-001', responsavel_id: 'resp-001', situacao: 'pendente', respondida_em: null });
    add('autorizacoes', { id: 'aut-002', evento_id: 'evt-016', estudante_id: 'est-001', responsavel_id: 'resp-001', situacao: 'autorizada', respondida_em: '2026-08-18T20:10' });
    add('autorizacoes', { id: 'aut-003', evento_id: 'evt-014', estudante_id: 'est-em-01', responsavel_id: 'resp-001', situacao: 'pendente', respondida_em: null });
    add('autorizacoes', { id: 'aut-004', evento_id: 'evt-005', estudante_id: 'est-002', responsavel_id: 'resp-002', situacao: 'autorizada', respondida_em: '2026-09-11T08:00' });

    var sols = [
      ['sol-001', 'hz', 'est-001', 'resp-001', 'declaracao_matricula', 'pronta', '2026-09-02T10:10', '2026-09-08T15:20'],
      ['sol-002', 'hz', 'est-004', 'resp-004', 'declaracao_frequencia', 'recebida', '2026-09-11T09:00', '2026-09-11T09:00'],
      ['sol-003', 'hz', 'est-009', 'resp-009', 'historico', 'em_analise', '2026-09-08T14:00', '2026-09-10T10:00'],
      ['sol-004', 'hz', 'est-015', 'resp-015', 'transferencia', 'pendente_documento', '2026-09-03T08:30', '2026-09-09T16:00'],
      ['sol-005', 'hz', 'est-028', 'resp-028', 'declaracao_matricula', 'recebida', '2026-09-12T11:20', '2026-09-12T11:20'],
      ['sol-006', 'hz', 'est-040', 'resp-040', 'declaracao_frequencia', 'em_analise', '2026-09-09T10:00', '2026-09-11T09:30'],
      ['sol-007', 'hz', 'est-061', 'resp-061', 'historico', 'recebida', '2026-09-13T18:00', '2026-09-13T18:00'],
      ['sol-008', 'hz', 'est-012', 'resp-012', 'declaracao_matricula', 'pronta', '2026-08-28T09:00', '2026-09-01T14:00']
    ];
    sols.forEach(function (s) {
      add('solicitacoes_documentos', { id: s[0], escola_id: s[1], estudante_id: s[2], responsavel_id: s[3], tipo: s[4], situacao: s[5], aberta_em: s[6], atualizada_em: s[7] });
    });
  });
})(window.BFCO);
