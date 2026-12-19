/* js/db/seed-operacoes.js — operações escolares da E. M. Horizonte (PLANO §5.3; MD §3.5): cardápios (2 semanas),
   execução da merenda (gerado), estoque, restrições (sem diagnóstico), rotas (pontos de referência em texto, nunca
   coordenada nem localização individual), avisos de transporte, chamados e histórico, patrimônio, biblioteca, reservas. */
(function (BFCO) {
  'use strict';
  BFCO.db.seeds = BFCO.db.seeds || [];
  BFCO.db.seeds.push(function (t, ctx) {
    var add = ctx.add, rnd = ctx.rnd, pad = ctx.pad, D = ctx.datas, HOJE = ctx.HOJE;

    /* ---- Cardápios: semana anterior (07–11/09, 07/09 feriado) publicada; semana atual seg–qua publicado, qui revisão, sex planejado ---- */
    var almocos = ['Arroz, feijão, frango e legumes', 'Arroz, feijão, carne moída e salada', 'Macarrão ao molho, frango desfiado e salada', 'Arroz, feijão, ovo e abobrinha refogada', 'Arroz, feijão, peixe assado e purê', 'Polenta com molho, frango e salada', 'Arroz, lentilha, frango e cenoura', 'Arroz, feijão, carne de panela e couve'];
    var lanches = ['Pão com queijo e suco de fruta', 'Bolo simples e leite', 'Fruta da estação e biscoito', 'Vitamina de banana e pão', 'Iogurte e cereal', 'Pão com requeijão e suco', 'Cuscuz e leite', 'Fruta e sanduíche natural'];
    var situacaoHoje = { '2026-09-14': 'publicado', '2026-09-15': 'publicado', '2026-09-16': 'publicado', '2026-09-17': 'revisao', '2026-09-18': 'planejado' };
    var contCard = 0, k = 0;
    D.diasDaSemana('2026-09-07').concat(D.diasDaSemana(HOJE)).forEach(function (data) {
      if (!D.diaLetivo(data)) { return; }
      var sit = situacaoHoje[data] || 'publicado';
      ['lanche', 'almoco'].forEach(function (ref) {
        contCard++;
        add('cardapios', { id: 'card-' + pad(contCard, 3), escola_id: 'hz', data: data, refeicao: ref, itens: ref === 'lanche' ? lanches[k % lanches.length] : almocos[k % almocos.length], situacao: sit, responsavel_id: 'prof-nutri-01' });
      });
      k++;
    });
    // Execução da merenda (gerado): dias letivos de setembro até ontem
    D.diasLetivos('2026-09-01', D.somarDias(HOJE, -1)).forEach(function (data, i) {
      add('execucao_merenda', { id: 'exm-' + pad(i + 1, 3), escola_id: 'hz', data: data, refeicoes_servidas: rnd.inteiro(372, 412), sobras_kg: rnd.decimal(2.1, 6.8, 1) });
    });
    [['Arroz', 180, 'kg', 80], ['Feijão', 96, 'kg', 60], ['Óleo', 24, 'L', 20], ['Macarrão', 42, 'kg', 30], ['Frango congelado', 38, 'kg', 50], ['Leite', 110, 'L', 60], ['Farinha de trigo', 26, 'kg', 25], ['Frutas da estação', 58, 'kg', 40]]
      .forEach(function (e, i) { add('estoque_itens', { id: 'estq-' + pad(i + 1, 2), escola_id: 'hz', item: e[0], quantidade: e[1], unidade: e[2], minimo: e[3] }); });
    ['est-006', 'est-019', 'est-044'].forEach(function (estId, i) {
      add('restricoes_alimentares', { id: 'rest-' + pad(i + 1, 2), estudante_id: estId, tipo: 'Restrição alimentar registrada', acesso: 'restrito' });
    });

    /* ---- Transporte: rotas com pontos de referência em texto; nenhuma coordenada, nenhuma localização individual ---- */
    add('rotas', { id: 'rota-01', escola_id: 'hz', nome: 'Rota 1 · Bairros do norte', turno: 'manha', pontos_referencia: ['Praça central', 'Posto de saúde do bairro Alto', 'Igreja matriz', 'E. M. Horizonte'], saida: '06:20', chegada: '06:55', estudantes_atendidos: 38, situacao: 'normal' });
    add('rotas', { id: 'rota-02', escola_id: 'hz', nome: 'Rota 2 · Zona rural leste', turno: 'manha', pontos_referencia: ['Entrada da estrada vicinal', 'Ponte do córrego', 'Capela da comunidade', 'E. M. Horizonte'], saida: '05:50', chegada: '06:50', estudantes_atendidos: 27, situacao: 'alterada' });
    add('rotas', { id: 'rota-03', escola_id: 'hz', nome: 'Rota 3 · Bairros do sul', turno: 'tarde', pontos_referencia: ['Terminal rodoviário', 'Mercado municipal', 'Campo de futebol do bairro', 'E. M. Horizonte'], saida: '12:10', chegada: '12:45', estudantes_atendidos: 31, situacao: 'normal' });
    add('avisos_transporte', { id: 'avt-01', rota_id: 'rota-02', data: '2026-09-11', texto: 'Trecho da estrada vicinal em obras: a rota segue pelo caminho alternativo e pode atrasar até 10 minutos nesta semana.', publicado_para: 'familias_da_rota' });
    add('avisos_transporte', { id: 'avt-02', rota_id: 'rota-01', data: '2026-09-04', texto: 'Novo horário de saída: 6h20 a partir de 08/09.', publicado_para: 'familias_da_rota' });

    /* ---- Manutenção: 8 chamados (2 abertos, 3 em atendimento, 2 concluídos, 1 bloqueado) ---- */
    var chamados = [
      ['cham-001', 'eletrica', 'Lâmpadas queimadas na Sala 3', 'Duas lâmpadas da Sala 3 precisam de troca.', 'media', 'prof-apoio-01', '2026-09-10T08:00', '2026-09-17', 'aberto'],
      ['cham-002', 'hidraulica', 'Torneira pingando no banheiro dos alunos', 'Torneira do banheiro do pátio com vazamento contínuo.', 'alta', 'prof-apoio-01', '2026-09-11T10:30', '2026-09-15', 'aberto'],
      ['cham-003', 'mobiliario', 'Carteiras com parafusos soltos no 7º B', 'Quatro carteiras da Sala 7 precisam de reaperto.', 'baixa', 'prof-apoio-01', '2026-09-02T09:00', '2026-09-16', 'em_atendimento'],
      ['cham-004', 'informatica', 'Projetor da Sala 5 sem imagem', 'Projetor não liga desde quinta-feira.', 'media', 'prof-apoio-01', '2026-09-04T13:00', '2026-09-18', 'em_atendimento'],
      ['cham-005', 'limpeza', 'Limpeza da caixa d’água', 'Limpeza semestral programada.', 'media', 'prof-apoio-01', '2026-09-01T08:00', '2026-09-19', 'em_atendimento'],
      ['cham-006', 'eletrica', 'Tomada solta na sala dos professores', 'Tomada precisa de fixação.', 'baixa', 'prof-apoio-01', '2026-08-25T09:00', '2026-09-01', 'concluido'],
      ['cham-007', 'hidraulica', 'Bebedouro do pátio sem pressão', 'Troca do filtro e regulagem.', 'alta', 'prof-apoio-01', '2026-08-28T11:00', '2026-09-03', 'concluido'],
      ['cham-008', 'mobiliario', 'Cobertura da quadra com telhas soltas', 'Telhas soltas após vento forte; área isolada.', 'alta', 'prof-dir-01', '2026-08-31T07:30', '2026-09-12', 'bloqueado']
    ];
    var contHist = 0;
    chamados.forEach(function (c) {
      add('chamados', { id: c[0], escola_id: 'hz', categoria: c[1], titulo: c[2], descricao: c[3], prioridade: c[4], responsavel_id: c[5], aberto_em: c[6], prazo: c[7], situacao: c[8] });
      contHist++;
      add('chamados_historico', { id: 'chh-' + pad(contHist, 3), chamado_id: c[0], em: c[6], texto: 'Chamado aberto', situacao: 'aberto' });
      if (c[8] !== 'aberto') {
        contHist++;
        add('chamados_historico', { id: 'chh-' + pad(contHist, 3), chamado_id: c[0], em: D.somarDias(D.soData(c[6]), 1) + 'T09:00', texto: 'Atendimento iniciado', situacao: 'em_atendimento' });
      }
      if (c[8] === 'concluido') {
        contHist++;
        add('chamados_historico', { id: 'chh-' + pad(contHist, 3), chamado_id: c[0], em: c[7] + 'T16:00', texto: 'Serviço concluído e conferido', situacao: 'concluido' });
      }
      if (c[8] === 'bloqueado') {
        contHist++;
        add('chamados_historico', { id: 'chh-' + pad(contHist, 3), chamado_id: c[0], em: '2026-09-11T16:00', texto: 'Aguardando material: telhas em compra pela secretaria', situacao: 'bloqueado' });
      }
    });

    /* ---- Patrimônio, biblioteca (títulos genéricos inventados), reservas de espaço ---- */
    [['Mobiliário', 'Carteiras escolares', 460, 'em_uso'], ['Mobiliário', 'Cadeiras', 480, 'em_uso'], ['Informática', 'Computadores do laboratório', 24, 'em_uso'],
     ['Informática', 'Projetores', 6, 'manutencao'], ['Informática', 'Notebooks da equipe', 8, 'em_uso'], ['Cozinha', 'Fogão industrial', 2, 'em_uso'],
     ['Cozinha', 'Geladeiras', 3, 'em_uso'], ['Esporte', 'Bolas e redes', 30, 'disponivel'], ['Biblioteca', 'Estantes', 14, 'em_uso'], ['Geral', 'Ventiladores de parede', 36, 'em_uso']]
      .forEach(function (p, i) { add('patrimonio_itens', { id: 'pat-' + pad(i + 1, 2), escola_id: 'hz', categoria: p[0], item: p[1], quantidade: p[2], situacao: p[3] }); });
    [['Fábulas para ler em voz alta', 'livro', true], ['O céu de cada noite', 'livro', true], ['Frações na cozinha', 'livro', false], ['Histórias do nosso bairro', 'livro', true],
     ['Mapas e caminhos', 'digital', true], ['Formas e cores', 'livro', true], ['Primeiras palavras em inglês', 'digital', true], ['Brincadeiras de todos os tempos', 'livro', false],
     ['Água: de onde vem, para onde vai', 'digital', true], ['Contos para a Semana da leitura', 'livro', true]]
      .forEach(function (b, i) { add('biblioteca_itens', { id: 'bib-' + pad(i + 1, 2), escola_id: 'hz', titulo: b[0], tipo: b[1], disponivel: b[2] }); });
    [['hz-bib', '2026-09-14', '10:00', '10:50', 'Atividade de leitura · 5º ano A', 'prof-01'], ['hz-lab', '2026-09-15', '08:40', '09:30', 'Pesquisa orientada · 8º ano A', 'prof-17'],
     ['hz-qua', '2026-09-16', '14:40', '15:30', 'Jogos cooperativos · 3º ano B', 'prof-11'], ['hz-bib', '2026-09-18', '09:00', '11:30', 'Mostra de projetos da escola', 'prof-coord-01']]
      .forEach(function (r, i) { add('reservas_espacos', { id: 'resv-' + pad(i + 1, 2), sala_id: r[0], data: r[1], inicio: r[2], fim: r[3], finalidade: r[4], profissional_id: r[5] }); });
  });
})(window.BFCO);
