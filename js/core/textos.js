/* js/core/textos.js — rótulos de enum, mensagens de toast e avisos fixos (PLANO §1.11; MD §1).
   Rótulo de situação sempre com tom e ícone (DS §10.3; PLANO §2.2): selo nunca é só cor. */
(function (BFCO) {
  'use strict';

  var perfis = {
    secretaria: { nome: 'Secretaria de Educação', curto: 'Secretaria', icone: 'account_balance', familia: 'c-rede', descricao: 'Visão macro da rede: unidades, indicadores consolidados, matrículas, planos de ação e Academy na rede.', layout: 'desktop' },
    gestao: { nome: 'Gestão escolar', curto: 'Gestão escolar', icone: 'school', familia: 'c-rede', descricao: 'Direção, coordenação e secretaria escolar: dashboard da unidade, alunos, turmas, pedagógico, comunicação e operações.', layout: 'desktop' },
    professor: { nome: 'Professor', curto: 'Professor', icone: 'menu_book', familia: 'c-pedag', descricao: 'Rotina pedagógica: diário de classe, chamada, atividades, avaliações, agenda e mensagens institucionais.', layout: 'desktop' },
    familia: { nome: 'Família', curto: 'Família', icone: 'family_restroom', familia: 'c-aluno', descricao: 'Mobile-first: agenda do estudante, comunicados, boletim e frequência, merenda e canais institucionais.', layout: 'mobile' },
    estudante: { nome: 'Estudante', curto: 'Estudante', icone: 'person', familia: 'c-aluno', descricao: 'Ambiente próprio: atividades, agenda, avisos, materiais e a BF&CO. Academy em área separada.', layout: 'mobile' }
  };

  var avisos = {
    demo: 'Demonstração · dados fictícios',
    demoCurto: 'Demo · fictício',
    trocaPerfil: 'A troca de perfil existe só na demonstração. No produto, cada pessoa acessa apenas o próprio perfil, com as permissões definidas pela rede.',
    certificado: 'MODELO ILUSTRATIVO — SEM VALIDADE',
    catalogo: 'Catálogo ilustrativo',
    formacao: 'Formação complementar',
    academySeparada: 'A BF&CO. Academy é formação complementar online. Não altera notas, frequência, histórico nem a grade oficial.',
    beneficio: 'Benefício pretendido, a medir após eventual piloto',
    beneficios: 'Benefícios pretendidos, a medir após eventual piloto',
    dadosFicticios: 'Dados fictícios · período ilustrativo',
    cardapio: 'Cardápio ilustrativo',
    moduloPlanejado: 'Módulo planejado',
    registroRestrito: 'Registro restrito a profissionais autorizados',
    canalInstitucional: 'Canal institucional, com registro',
    conversaEstudante: 'Conversa com registro, acompanhada pela escola',
    tecnologia: 'Tecnologia BF&CO. Class',
    emConstrucao: 'Em construção nesta etapa',
    enviadaDemo: 'Enviada na demonstração',
    anexoFicticio: 'arquivo fictício, sem conteúdo',
    nenhumEnvio: 'Nenhum dado sai desta demonstração.'
  };

  var toasts = {
    demoReiniciada: 'Demonstração reiniciada',
    diarioSalvo: 'Diário salvo na demonstração',
    atividadePublicada: 'Atividade publicada na demonstração',
    mensagemRegistrada: 'Mensagem registrada na demonstração. Nada foi enviado.',
    reuniaoSolicitada: 'Solicitação de reunião registrada na demonstração. Nada foi enviado.',
    rascunhoSalvo: 'Rascunho salvo na demonstração',
    entregaRegistrada: 'Entrega registrada na demonstração. Nenhum arquivo foi enviado.',
    cadastroSimulado: 'Cadastro simulado na demonstração. Nenhum dado foi salvo fora desta tela.',
    relatorioSimulado: 'Relatório simulado: nenhum documento oficial foi gerado',
    solicitacaoSimulada: 'Solicitação simulada na demonstração',
    cardapioPublicado: 'Cardápio publicado na demonstração',
    etapaConcluida: 'Etapa concluída na demonstração',
    acaoSimulada: 'Ação simulada na demonstração',
    comunicadoPublicado: 'Comunicado publicado na demonstração. Nada foi enviado.',
    lembreteSimulado: 'Lembrete simulado na demonstração. Nada foi enviado.',
    encaminhamentoRegistrado: 'Encaminhamento registrado na demonstração. Nada foi enviado.',
    reuniaoConfirmada: 'Reunião confirmada na demonstração. Nada foi enviado.',
    cardapioRevisao: 'Cardápio enviado para revisão na demonstração',
    unidadeTrocada: 'Unidade em uso trocada na demonstração',
    // E9a: operações da rede e da escola
    chamadoAberto: 'Chamado aberto na demonstração. Nada foi enviado.',
    situacaoAtualizada: 'Situação atualizada na demonstração',
    avisoTransporte: 'Aviso registrado na demonstração. Nada foi enviado às famílias.',
    planoCriado: 'Plano de ação criado na demonstração',
    etapaPlano: 'Etapa do plano atualizada na demonstração',
    exportacaoSimulada: 'Exportação simulada: nenhum arquivo foi gerado',
    configuracaoDemo: 'Configuração ilustrativa: nada é alterado na demonstração',
    // E9b: P1 de professor, família e estudante
    notasSalvas: 'Notas salvas na demonstração',
    notasPublicadas: 'Notas salvas e publicadas na demonstração. Nada foi enviado.',
    notasRecolhidas: 'Notas salvas. A avaliação deixou de aparecer para a família e o estudante.',
    materialPublicado: 'Material publicado na demonstração. Nenhum arquivo foi enviado.',
    solicitacaoRegistrada: 'Solicitação registrada na demonstração. Nenhum documento foi emitido.',
    justificativaRegistrada: 'Justificativa registrada na demonstração. A frequência não foi alterada.',
    autorizacaoRegistrada: 'Resposta registrada na demonstração. Nada foi enviado.',
    preferenciaSalva: 'Preferência salva na demonstração',
    // E11b: inclusão, a escola organizando o apoio
    atividadeAdaptada: 'Atividade publicada na demonstração, com versão adaptada para 1 estudante',
    evolucaoRegistrada: 'Evolução registrada na demonstração. A família vê no Plano de apoio.',
    diarioRegistrado: 'Registro salvo no diário casa–escola da demonstração. Nada foi enviado.',
    adaptacaoSalva: 'Notas e adaptação indicada salvas na demonstração'
  };

  // Tons do DS §10.3: ok · info · warn · bad · nv · '' (neutro)
  var situacoes = {
    frequencia: { presente: ['Presente', 'ok', 'check_circle'], ausente: ['Ausente', 'warn', 'warning'], justificada: ['Ausência justificada', '', 'remove'], pendente: ['Pendente', 'warn', 'pending'] },
    diario: { pendente: ['Diário pendente', 'warn', 'pending'], salvo: ['Diário salvo', 'ok', 'check_circle'] },
    atividade: { rascunho: ['Rascunho', '', 'remove'], agendada: ['Agendada', 'info', 'schedule'], publicada: ['Publicada', 'ok', 'check_circle'] },
    entrega: { pendente: ['Pendente', 'warn', 'pending'], entregue: ['Entregue', 'ok', 'check_circle'], em_revisao: ['Em revisão', 'info', 'sync'], devolvida: ['Devolvida', 'ok', 'check_circle'], atrasada: ['Atrasada', 'warn', 'warning'] },
    matricula: { ativa: ['Ativa', 'ok', 'check_circle'], transferida: ['Transferida', '', 'swap_horiz'], remanejada: ['Remanejada', '', 'swap_horiz'], concluida: ['Concluída', '', 'check_circle'] },
    movimentacao: { concluida: ['Concluída', 'ok', 'check_circle'], a_revisar: ['A revisar', 'warn', 'pending'] },
    plano: { no_prazo: ['No prazo', 'info', 'schedule'], atencao: ['Atenção', 'warn', 'warning'], concluido: ['Concluído', 'ok', 'check_circle'] },
    chamado: { aberto: ['Aberto', 'warn', 'pending'], em_atendimento: ['Em atendimento', 'info', 'sync'], concluido: ['Concluído', 'ok', 'check_circle'], bloqueado: ['Bloqueado', 'bad', 'error'] },
    rota: { normal: ['Normal', '', 'check_circle'], alterada: ['Alterada', 'warn', 'warning'], suspensa: ['Suspensa', 'bad', 'error'] },
    cardapio: { planejado: ['Planejado', '', 'remove'], revisao: ['Em revisão', 'warn', 'pending'], publicado: ['Publicado', 'ok', 'check_circle'] },
    solicitacao: { recebida: ['Recebida', 'info', 'schedule'], em_analise: ['Em análise', 'info', 'sync'], pronta: ['Pronta', 'ok', 'check_circle'], pendente_documento: ['Pendente de documento', 'warn', 'pending'] },
    justificativa: { enviada: ['Enviada', 'info', 'schedule'], aceita: ['Aceita', 'ok', 'check_circle'], em_analise: ['Em análise', 'info', 'sync'] },
    conversa: { aberta: ['Aberta', 'info', 'schedule'], respondida: ['Respondida', 'ok', 'check_circle'], encerrada: ['Encerrada', '', 'remove'] },
    reuniao: { solicitada: ['Solicitada', 'info', 'schedule'], confirmada: ['Confirmada', 'ok', 'check_circle'], realizada: ['Realizada', '', 'check_circle'], cancelada: ['Cancelada', '', 'remove'] },
    autorizacao: { pendente: ['Pendente', 'warn', 'pending'], autorizada: ['Autorizada', 'ok', 'check_circle'], nao_autorizada: ['Não autorizada', '', 'remove'] },
    galeria: { em_moderacao: ['Em moderação', 'info', 'sync'], publicado: ['Publicado', 'ok', 'check_circle'], arquivado: ['Arquivado', '', 'inventory'] },
    patrimonio: { disponivel: ['Disponível', 'ok', 'check_circle'], em_uso: ['Em uso', '', 'remove'], manutencao: ['Em manutenção', 'warn', 'pending'] },
    periodo: { fechado: ['Fechado', '', 'check_circle'], em_andamento: ['Em andamento', 'info', 'sync'], futuro: ['Futuro', '', 'schedule'] },
    anoLetivo: { em_andamento: ['Em andamento', 'info', 'sync'], encerrado: ['Encerrado', '', 'check_circle'] },
    escola: { ativa: ['Ativa', 'ok', 'check_circle'], em_implantacao: ['Em implantação', 'info', 'sync'] },
    academyMatricula: { em_andamento: ['Em andamento', 'info', 'sync'], concluido: ['Concluído', 'ok', 'check_circle'], nao_iniciado: ['Não iniciado', '', 'remove'] },
    leitura: { lida: ['Leitura confirmada', 'ok', 'check_circle'], pendente: ['Pendente', 'warn', 'pending'] },
    // E11b: plano de apoio (PEI). Situação da meta e evolução descrevem o percurso, nunca a pessoa
    pei: { em_elaboracao: ['Em elaboração', 'info', 'edit_note'], vigente: ['Vigente', 'ok', 'check_circle'], em_revisao: ['Em revisão', 'warn', 'pending'] },
    metaPei: { iniciada: ['Iniciada', '', 'flag'], em_progresso: ['Em progresso', 'info', 'sync'], alcancada: ['Alcançada', 'ok', 'check_circle'] },
    evolucao: { avancou: ['Avançou', 'ok', 'trending_up'], manteve: ['Manteve', '', 'trending_flat'], precisa_apoio: ['Precisa de mais apoio', 'warn', 'support'] },
    acessibilidadeFisica: { tem: ['Tem', 'ok', 'check_circle'], falta: ['Falta', 'warn', 'warning'] }
  };

  var rotulos = {
    turno: { manha: 'Manhã', tarde: 'Tarde', noite: 'Noite' },
    zona: { urbana: 'Urbana', rural: 'Rural' },
    funcao: { professor: 'Professor(a)', direcao: 'Direção', coordenacao: 'Coordenação', secretaria_escolar: 'Secretaria escolar', apoio: 'Apoio', nutricao: 'Nutrição', gestao_rede: 'Gestão da rede', professor_aee: 'Professor(a) de AEE', apoio_escolar: 'Profissional de apoio' },
    vinculo: { efetivo: 'Efetivo', contratado: 'Contratado' },
    parentesco: { mae: 'Mãe', pai: 'Pai', responsavel_legal: 'Responsável legal' },
    canalPreferido: { app: 'Aplicativo', atendimento_escola: 'Atendimento na escola' },
    tipoAtividade: { tarefa: 'Tarefa', trabalho: 'Trabalho', projeto: 'Projeto', leitura: 'Leitura', material_apoio: 'Material de apoio' },
    tipoEvento: { reuniao: 'Reunião', prova: 'Avaliação', entrega: 'Entrega', evento: 'Evento', atendimento: 'Atendimento', feriado: 'Feriado', conselho: 'Conselho de classe' },
    publico: { equipe: 'Equipe', familias: 'Famílias', estudantes: 'Estudantes', todos: 'Todos' },
    escopo: { rede: 'Rede', escola: 'Escola', turma: 'Turma' },
    categoriaComunicado: { aviso: 'Aviso', evento: 'Evento', servico: 'Serviço', pedagogico: 'Pedagógico' },
    canalConversa: { professor: 'Professor(a)', coordenacao: 'Coordenação', secretaria_escolar: 'Secretaria escolar', estudante_professor: 'Estudante e professor(a)' },
    autorTipo: { responsavel: 'Responsável', profissional: 'Escola', estudante: 'Estudante', sistema: 'Sistema' },
    tipoNotificacao: { atividade: 'Atividade', comunicado: 'Comunicado', mensagem: 'Mensagem', evento: 'Agenda', documento: 'Documento', academy: 'Academy', frequencia: 'Frequência' },
    preferenciaNotificacao: { atividade: 'Atividades e prazos', comunicado: 'Comunicados da escola e da rede', mensagem: 'Respostas da escola', evento: 'Agenda e eventos', documento: 'Documentos e solicitações', academy: 'BF&CO. Academy (formação complementar)', frequencia: 'Frequência' },
    motivoJustificativa: { saude: 'Consulta ou motivo de saúde', familiar: 'Compromisso familiar', transporte: 'Problema com o transporte', outro: 'Outro motivo' },
    tipoMaterial: { texto: 'Texto', pdf: 'PDF', video: 'Vídeo', link: 'Link autorizado' },
    tipoRegistro: { observacao: 'Observação', encaminhamento: 'Encaminhamento', apoio: 'Apoio' },
    origemPortfolio: { atividade: 'Atividade', academy: 'Academy' },
    refeicao: { lanche: 'Lanche', almoco: 'Almoço' },
    categoriaChamado: { eletrica: 'Elétrica', hidraulica: 'Hidráulica', mobiliario: 'Mobiliário', informatica: 'Informática', limpeza: 'Limpeza' },
    prioridade: { baixa: 'Baixa', media: 'Média', alta: 'Alta' },
    tipoMovimentacao: { matricula: 'Matrícula', transferencia: 'Transferência', remanejamento: 'Remanejamento' },
    tipoDocumento: { declaracao_matricula: 'Declaração de matrícula', declaracao_frequencia: 'Declaração de frequência', historico: 'Histórico escolar', transferencia: 'Transferência' },
    tipoPendencia: { documentos: 'Documentos', justificativas: 'Justificativas', diarios: 'Diários pendentes', solicitacoes: 'Solicitações' },
    tipoAulaAcademy: { video_ilustrativo: 'Vídeo ilustrativo', texto: 'Leitura', exercicio: 'Exercício', projeto: 'Projeto' },
    nivelAcademy: { introdutorio: 'Introdutório' },
    tipoSala: { aula: 'Sala de aula', laboratorio: 'Laboratório', biblioteca: 'Biblioteca', quadra: 'Quadra', refeitorio: 'Refeitório', recursos: 'Sala de recursos' },
    tipoBiblioteca: { livro: 'Livro', digital: 'Digital' },
    layoutMobile: { celular: 'Celular', web: 'Web' },
    marca: { bfco: 'BF&CO. Class', rede: 'Rede Municipal Exemplo' },
    // E11b: inclusão. Categorias dizem o tipo de apoio, nunca o motivo
    categoriaApoio: { comunicacao: 'Comunicação', rotina: 'Rotina', sensorial: 'Conforto sensorial', leitura: 'Leitura', visao: 'Visão', audicao: 'Audição', mobilidade: 'Mobilidade', atencao: 'Atenção', altas_habilidades: 'Aprofundamento' },
    areaMeta: { comunicacao: 'Comunicação', autonomia: 'Autonomia na rotina', leitura_escrita: 'Leitura e escrita', matematica: 'Matemática', interacao: 'Interação', motor: 'Movimento' },
    tipoAdaptacao: { tempo_extra: 'Tempo extra', enunciado_audio: 'Enunciado em áudio', pictogramas: 'Pictogramas', fonte_ampliada: 'Letra ampliada', versao_simplificada: 'Versão simplificada', ledor: 'Ledor', interprete_libras: 'Intérprete de Libras' },
    autorDiario: { familia: 'Família', escola: 'Escola' },
    sono: { bem: 'Dormiu bem', regular: 'Sono regular', mal: 'Dormiu mal' },
    alimentacao: { bem: 'Comeu bem', regular: 'Comeu pouco', mal: 'Quase não comeu' },
    diaDiario: { tranquilo: 'Dia tranquilo', agitado: 'Dia agitado', dificil: 'Dia difícil' },
    itemAcessibilidade: { rampa: 'Rampa de acesso', banheiro_adaptado: 'Banheiro adaptado', piso_tatil: 'Piso tátil', sinalizacao: 'Sinalização acessível' },
    diaSemana: { 1: 'Segunda-feira', 2: 'Terça-feira', 3: 'Quarta-feira', 4: 'Quinta-feira', 5: 'Sexta-feira' }
  };

  function situacao(dominio, valor) {
    var d = situacoes[dominio] || {};
    var s = d[valor];
    if (!s) { return { rotulo: String(valor || ''), tom: '', icone: 'info' }; }
    return { rotulo: s[0], tom: s[1], icone: s[2] };
  }
  function rotulo(dominio, valor) {
    var d = rotulos[dominio] || {};
    return d[valor] !== undefined ? d[valor] : String(valor === null || valor === undefined ? '' : valor);
  }
  function listaTurnos(turnos) { return (turnos || []).map(function (t) { return rotulo('turno', t); }).join(', '); }
  function plural(n, um, varios) { return n === 1 ? um : varios; }
  function numero(n) {
    // 3420 → "3.420"; 94.8 → "94,8"
    if (n === null || n === undefined || isNaN(n)) { return ''; }
    var partes = String(n).split('.');
    partes[0] = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return partes.join(',');
  }
  function percentual(n, casas) {
    if (n === null || n === undefined || isNaN(n)) { return ''; }
    var f = Math.pow(10, casas === undefined ? 1 : casas);
    return numero(Math.round(n * f) / f) + '%';
  }

  BFCO.textos = {
    perfis: perfis, avisos: avisos, toasts: toasts, situacoes: situacoes, rotulos: rotulos,
    situacao: situacao, rotulo: rotulo, listaTurnos: listaTurnos, plural: plural, numero: numero, percentual: percentual,
    produto: 'BF&CO. Class', academy: 'BF&CO. Academy', tituloBase: 'BF&CO. Class'
  };
  BFCO.core.textos = BFCO.textos;
})(window.BFCO);
