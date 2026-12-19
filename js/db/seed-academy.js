/* js/db/seed-academy.js — BF&CO. Academy (PLANO §5.5; MD §3.7; CTX §2.2, §12). Tudo à mão.
   Catálogo ILUSTRATIVO de cursos livres online: nada de kit, robótica física, aula presencial, diploma técnico ou
   curso "já existente". Só estudante_id liga à Class; nenhuma chave para notas, frequências, avaliações,
   disciplinas ou matrículas (MD §2). Progresso é calculado (q.progressoCurso), nunca guardado.
   Fundamentos de tecnologia: 3 módulos, 9 etapas; Estudante EM 01 tem 8 concluídas (89%). */
(function (BFCO) {
  'use strict';
  BFCO.db.seeds = BFCO.db.seeds || [];
  BFCO.db.seeds.push(function (t, ctx) {
    var add = ctx.add;

    add('academy_linhas', { id: 'kids', nome: 'Academy Kids', faixa: '6–10 anos', idade_min: 6, idade_max: 10, oferta_escolar: true, descricao: 'Lógica, sequências e criatividade digital com simulações na tela, adequadas à idade.' });
    add('academy_linhas', { id: 'junior', nome: 'Academy Junior', faixa: '11–14 anos', idade_min: 11, idade_max: 14, oferta_escolar: true, descricao: 'Pensamento computacional, cidadania digital e organização de projetos.' });
    add('academy_linhas', { id: 'future', nome: 'Academy Future', faixa: '15–17 anos', idade_min: 15, idade_max: 17, oferta_escolar: true, descricao: 'Cursos preparatórios de competências para quem se aproxima do fim do ensino médio.' });
    add('academy_linhas', { id: 'professional', nome: 'Academy Professional', faixa: 'Adultos', idade_min: 18, idade_max: null, oferta_escolar: false, descricao: 'Oferta independente para adultos, fora da oferta escolar. Não aparece no catálogo do estudante.' });

    function curso(id, linha, titulo, tema, horas, resumo, objetivos, modulos) {
      add('academy_cursos', {
        id: id, linha_id: linha, titulo: titulo, tema: tema, nivel: 'introdutorio', carga_horaria_ilustrativa: horas, resumo: resumo,
        objetivos: objetivos, criterios_conclusao: ['Concluir todas as etapas', 'Responder às questões de verificação', 'Entregar o projeto final (quando houver)'],
        certificavel: true, ilustrativo: true
      });
      modulos.forEach(function (m, i) { add('academy_modulos', { id: id + '-m' + (i + 1), curso_id: id, ordem: i + 1, titulo: m }); });
    }
    function aula(id, modulo, ordem, titulo, tipo, min, conteudo) {
      add('academy_aulas', { id: id, modulo_id: modulo, ordem: ordem, titulo: titulo, tipo: tipo, duracao_min: min, conteudo: conteudo || null });
    }

    /* ---- Kids ---- */
    curso('acd-kids-logica', 'kids', 'Lógica e sequências', 'Lógica', 4, 'Aprender a pensar em passos: o que vem antes, o que vem depois e como organizar uma sequência.', ['Reconhecer uma sequência de passos', 'Ordenar instruções simples', 'Identificar padrões que se repetem'], ['Passo a passo', 'Padrões']);
    aula('acd-kl-a1', 'acd-kids-logica-m1', 1, 'O que é uma sequência?', 'video_ilustrativo', 5, { blocos: [
      { tipo: 'paragrafo', texto: 'Uma sequência é uma lista de passos em ordem. Para fazer um sanduíche, primeiro você pega o pão, depois coloca o recheio e por último fecha. Se trocar a ordem, não dá certo!' },
      { tipo: 'paragrafo', texto: 'Neste vídeo ilustrativo, veja três sequências do dia a dia e descubra o que acontece quando um passo fica fora do lugar.' }] });
    aula('acd-kl-a2', 'acd-kids-logica-m2', 1, 'Ordene os passos: escovar os dentes', 'exercicio', 6, { blocos: [
      { tipo: 'paragrafo', texto: 'Arraste os blocos para a ordem certa. Esta é uma simulação na tela: nenhum equipamento é necessário.' },
      { tipo: 'ordenar', itens: ['Molhar a escova', 'Colocar a pasta', 'Escovar por 2 minutos', 'Enxaguar a boca'] }] });
    aula('acd-kl-a3', 'acd-kids-logica-m2', 2, 'Encontre o padrão', 'exercicio', 6, { blocos: [
      { tipo: 'paragrafo', texto: 'Padrões são coisas que se repetem: azul, verde, azul, verde… Qual vem depois?' }],
      questao: { enunciado: 'Na sequência "círculo, quadrado, círculo, quadrado", qual é a próxima forma?', opcoes: ['Triângulo', 'Círculo', 'Quadrado'], correta: 1, explicacao: 'O padrão repete círculo e quadrado. Depois de quadrado vem círculo.' } });
    aula('acd-kl-a4', 'acd-kids-logica-m2', 2, 'Crie sua sequência', 'projeto', 8, { blocos: [
      { tipo: 'paragrafo', texto: 'Agora é sua vez: escolha uma tarefa do seu dia e escreva os passos em ordem. Peça para alguém da família seguir seus passos e veja se deu certo!' }] });
    curso('acd-kids-criatividade', 'kids', 'Criatividade digital', 'Criatividade', 4, 'Criar histórias, desenhos e pequenas animações com ferramentas digitais simples.', ['Planejar uma história curta', 'Criar um desenho digital', 'Combinar imagem e texto'], ['Imaginar', 'Criar na tela']);
    curso('acd-kids-escolhas', 'kids', 'Escolhas conscientes no dia a dia', 'Convivência', 3, 'Organizar tarefas, combinar regras e fazer boas escolhas em casa e na escola.', ['Organizar uma lista de tarefas', 'Reconhecer escolhas e consequências', 'Colaborar em grupo'], ['Minhas tarefas', 'Escolher bem']);

    /* ---- Junior ---- */
    curso('acd-jr-pc', 'junior', 'Pensamento computacional', 'Tecnologia', 8, 'Decompor problemas, reconhecer padrões e montar algoritmos simples, com simulações na tela.', ['Decompor um problema em partes', 'Escrever um algoritmo em linguagem natural', 'Testar e corrigir uma sequência'], ['Decompor', 'Padrões e abstração', 'Algoritmos']);
    curso('acd-jr-cidadania', 'junior', 'Cidadania digital', 'Convivência', 6, 'Usar a internet com segurança e respeito: privacidade, fontes confiáveis e convivência online.', ['Proteger dados pessoais', 'Avaliar fontes de informação', 'Conviver com respeito online'], ['Privacidade', 'Informação confiável', 'Convivência']);
    curso('acd-jr-projetos', 'junior', 'Organização de projetos', 'Organização', 6, 'Planejar um projeto do início ao fim: objetivo, etapas, prazos e apresentação.', ['Definir objetivo e etapas', 'Distribuir tarefas e prazos', 'Apresentar o resultado'], ['Planejar', 'Executar', 'Apresentar']);

    /* ---- Future: cursos preparatórios online (temas definidos pelo dono) ---- */
    curso('acd-fundtec', 'future', 'Fundamentos de tecnologia', 'Tecnologia', 12, 'Princípios de tecnologia para o dia a dia e para o trabalho: como funcionam computadores, internet, dados e ferramentas digitais.', ['Explicar o que são hardware, software e internet', 'Organizar informações em ferramentas digitais', 'Reconhecer cuidados básicos de segurança', 'Relacionar tecnologia e oportunidades de trabalho'], ['O que é tecnologia no dia a dia', 'Dados e informação', 'Tecnologia e trabalho']);
    aula('acd-ft-a1', 'acd-fundtec-m1', 1, 'Tecnologia ao nosso redor', 'video_ilustrativo', 8, { blocos: [
      { tipo: 'paragrafo', texto: 'Tecnologia não é só o celular. É o sistema que organiza a fila do posto de saúde, o caixa do mercado, o ônibus que passa no horário. Neste vídeo ilustrativo, percorremos um dia comum e marcamos onde a tecnologia aparece.' },
      { tipo: 'paragrafo', texto: 'Ao final, você vai conseguir listar cinco situações do seu dia em que um sistema digital está trabalhando sem você perceber.' }] });
    aula('acd-ft-a2', 'acd-fundtec-m1', 2, 'Hardware e software: a dupla que faz tudo funcionar', 'texto', 10, { blocos: [
      { tipo: 'paragrafo', texto: 'Hardware é tudo o que você consegue tocar: tela, teclado, processador, memória. Software é o conjunto de instruções que diz ao hardware o que fazer: o sistema operacional, os aplicativos, os jogos.' },
      { tipo: 'paragrafo', texto: 'Um computador sem software é uma caixa. Um software sem hardware é um texto. Juntos, viram ferramenta.' }],
      questao: { enunciado: 'Qual destes itens é software?', opcoes: ['A tela do celular', 'O aplicativo de mensagens', 'O processador'], correta: 1, explicacao: 'O aplicativo é um conjunto de instruções (software). Tela e processador são hardware.' } });
    aula('acd-ft-a3', 'acd-fundtec-m1', 3, 'Como a internet leva uma mensagem', 'texto', 10, { blocos: [
      { tipo: 'paragrafo', texto: 'Quando você envia uma mensagem, ela é dividida em pequenos pacotes que viajam por cabos, antenas e servidores até o destino, onde são remontados. Cada pacote sabe de onde veio e para onde vai.' },
      { tipo: 'paragrafo', texto: 'Por isso a internet funciona mesmo quando um caminho está ocupado: os pacotes escolhem outra rota.' }] });
    aula('acd-ft-a4', 'acd-fundtec-m2', 1, 'Dado, informação e decisão', 'video_ilustrativo', 8, { blocos: [
      { tipo: 'paragrafo', texto: '"428" é um dado. "428 estudantes matriculados na escola" é uma informação. "Precisamos de mais uma turma no 5º ano" é uma decisão. Tecnologia ajuda a transformar dados em informação; a decisão continua sendo das pessoas.' }] });
    aula('acd-ft-a5', 'acd-fundtec-m2', 2, 'Planilhas e organização de informações', 'exercicio', 12, { blocos: [
      { tipo: 'paragrafo', texto: 'Uma planilha organiza informações em linhas e colunas. Cada linha é um registro; cada coluna, uma característica. Com isso dá para somar, filtrar e comparar.' },
      { tipo: 'paragrafo', texto: 'Exercício: monte uma tabela com os gastos de uma semana (dia, item, valor) e descubra em que dia gastou mais.' }],
      questao: { enunciado: 'Em uma planilha de gastos, o que deve ficar em cada LINHA?', opcoes: ['Uma característica, como "valor"', 'Um registro, como "terça-feira, lanche, R$ 8,00"', 'O total do mês'], correta: 1, explicacao: 'Cada linha é um registro completo; as colunas são as características (dia, item, valor).' } });
    aula('acd-ft-a6', 'acd-fundtec-m2', 3, 'Segurança básica: senhas e cuidados online', 'texto', 10, { blocos: [
      { tipo: 'paragrafo', texto: 'Senhas longas e diferentes para cada serviço, verificação em duas etapas e desconfiança de links inesperados: três hábitos que evitam a maior parte dos problemas.' },
      { tipo: 'paragrafo', texto: 'Dado pessoal é valioso. Antes de compartilhar, pergunte: quem vai receber, para quê e por quanto tempo.' }] });
    aula('acd-ft-a7', 'acd-fundtec-m3', 1, 'Ferramentas digitais no ambiente de trabalho', 'video_ilustrativo', 8, { blocos: [
      { tipo: 'paragrafo', texto: 'E-mail, agenda compartilhada, documentos colaborativos, sistemas de atendimento. Neste vídeo ilustrativo, acompanhamos uma equipe fictícia organizando uma semana de trabalho com essas ferramentas.' }] });
    aula('acd-ft-a8', 'acd-fundtec-m3', 2, 'Automação e o papel das pessoas', 'texto', 10, { blocos: [
      { tipo: 'paragrafo', texto: 'Automação é deixar que o sistema faça tarefas repetitivas: enviar um lembrete, somar uma coluna, organizar uma fila. O que não se automatiza é o julgamento: entender o contexto, decidir, cuidar das pessoas.' }],
      questao: { enunciado: 'Qual destas tarefas depende mais do julgamento humano do que de automação?', opcoes: ['Enviar lembrete de reunião', 'Somar as vendas do mês', 'Decidir como apoiar um colega com dificuldade'], correta: 2, explicacao: 'Apoiar uma pessoa exige entender o contexto e decidir: é julgamento humano.' } });
    aula('acd-ft-a9', 'acd-fundtec-m3', 3, 'Projeto final: mapa de uma rotina digital', 'projeto', 15, { blocos: [
      { tipo: 'paragrafo', texto: 'Escolha uma rotina (da escola, de casa ou de um trabalho que você conhece) e desenhe o mapa dela: quais passos existem, onde entra tecnologia, onde entra decisão humana e o que poderia ser organizado melhor.' },
      { tipo: 'paragrafo', texto: 'Ao concluir esta etapa, você completa o curso e o modelo ilustrativo de certificado fica disponível em Certificados.' }] });

    curso('acd-ft-ia', 'future', 'IA básica e uso responsável', 'Tecnologia', 8, 'O que é inteligência artificial, como ela aprende e como usá-la com responsabilidade nos estudos e no trabalho.', ['Explicar como um sistema de IA aprende com exemplos', 'Reconhecer limites e vieses', 'Usar IA como apoio, sem substituir o próprio raciocínio'], ['O que é IA', 'Limites e cuidados', 'IA no estudo e no trabalho']);
    ['Como a IA aprende com exemplos', 'O que a IA não sabe', 'Vieses e responsabilidade', 'IA como apoio ao estudo', 'Projeto: um uso responsável de IA'].forEach(function (titulo, i) {
      aula('acd-ia-a' + (i + 1), 'acd-ft-ia-m' + (i < 2 ? 1 : (i < 3 ? 2 : 3)), (i < 2 ? i + 1 : (i < 3 ? 1 : i - 2)), titulo, i === 4 ? 'projeto' : (i % 2 === 0 ? 'video_ilustrativo' : 'texto'), 10, null);
    });
    curso('acd-ft-adm', 'future', 'Administração e processos', 'Administração', 10, 'Como uma organização funciona: processos, rotinas, papéis e melhoria contínua.', ['Mapear um processo simples', 'Identificar gargalos', 'Propor uma melhoria'], ['O que é um processo', 'Mapear e medir', 'Melhorar']);
    curso('acd-ft-finan', 'future', 'Educação financeira', 'Finanças', 8, 'Orçamento pessoal, poupança, juros e decisões de consumo conscientes.', ['Montar um orçamento mensal', 'Entender juros simples e compostos', 'Planejar uma meta financeira'], ['Orçamento', 'Juros e crédito', 'Metas']);
    curso('acd-ft-gestao', 'future', 'Fundamentos de gestão', 'Gestão', 10, 'Planejar, organizar, acompanhar e comunicar: o básico de gestão aplicado a projetos e equipes.', ['Definir metas e indicadores', 'Organizar uma equipe pequena', 'Acompanhar resultados'], ['Planejar', 'Organizar', 'Acompanhar']);
    curso('acd-ft-comunic', 'future', 'Comunicação e carreira', 'Carreira', 8, 'Comunicar-se bem em entrevistas, apresentações e mensagens profissionais; explorar caminhos de carreira.', ['Apresentar-se de forma clara', 'Escrever mensagens profissionais', 'Explorar áreas de interesse'], ['Falar e ouvir', 'Escrever bem', 'Explorar carreiras']);
    ['Primeira impressão', 'Ouvir para responder', 'Mensagens profissionais', 'Currículo em uma página', 'Mapa de interesses', 'Projeto: apresentação pessoal para uma vaga'].forEach(function (titulo, i) {
      aula('acd-cc-a' + (i + 1), 'acd-ft-comunic-m' + (i < 2 ? 1 : (i < 4 ? 2 : 3)), (i < 2 ? i + 1 : (i < 4 ? i - 1 : i - 3)), titulo, i === 5 ? 'projeto' : (i % 2 === 0 ? 'video_ilustrativo' : 'texto'), 8, null);
    });
    curso('acd-ft-mkt', 'future', 'Marketing e CRM introdutórios', 'Marketing', 8, 'Como organizações se comunicam com seu público e organizam o relacionamento com clientes.', ['Entender público e mensagem', 'Conhecer o que é um CRM', 'Planejar uma comunicação simples'], ['Público e mensagem', 'Relacionamento (CRM)', 'Planejar uma campanha']);

    /* ---- Matrículas, progresso e certificado modelo ---- */
    add('academy_matriculas', { id: 'am-001', estudante_id: 'est-em-01', curso_id: 'acd-fundtec', iniciada_em: '2026-08-10', concluida_em: null });
    add('academy_matriculas', { id: 'am-002', estudante_id: 'est-em-01', curso_id: 'acd-ft-comunic', iniciada_em: '2026-07-28', concluida_em: '2026-08-28' });
    add('academy_matriculas', { id: 'am-003', estudante_id: 'est-em-01', curso_id: 'acd-ft-ia', iniciada_em: '2026-09-01', concluida_em: null });
    add('academy_matriculas', { id: 'am-004', estudante_id: 'est-001', curso_id: 'acd-kids-logica', iniciada_em: '2026-08-17', concluida_em: null });
    var prog = 0;
    function progresso(mat, aulaId, quando) { prog++; add('academy_progresso', { id: 'ap-' + ctx.pad(prog, 3), matricula_id: mat, aula_id: aulaId, concluida_em: quando }); }
    ['acd-ft-a1', 'acd-ft-a2', 'acd-ft-a3', 'acd-ft-a4', 'acd-ft-a5', 'acd-ft-a6', 'acd-ft-a7', 'acd-ft-a8'].forEach(function (a, i) { progresso('am-001', a, ['2026-08-10', '2026-08-12', '2026-08-17', '2026-08-19', '2026-08-24', '2026-08-31', '2026-09-02', '2026-09-09'][i] + 'T19:30'); });
    ['acd-cc-a1', 'acd-cc-a2', 'acd-cc-a3', 'acd-cc-a4', 'acd-cc-a5', 'acd-cc-a6'].forEach(function (a, i) { progresso('am-002', a, ['2026-07-28', '2026-07-30', '2026-08-04', '2026-08-11', '2026-08-20', '2026-08-28'][i] + 'T20:00'); });
    ['acd-ia-a1', 'acd-ia-a2'].forEach(function (a, i) { progresso('am-003', a, ['2026-09-01', '2026-09-08'][i] + 'T19:00'); });
    ['acd-kl-a1', 'acd-kl-a2'].forEach(function (a, i) { progresso('am-004', a, ['2026-08-17', '2026-08-24'][i] + 'T17:00'); });
    add('academy_certificados', { id: 'acert-001', matricula_id: 'am-002', codigo_exemplo: 'EXEMPLO-0000', gerado_em: '2026-08-28T20:05', modelo_ilustrativo: true });
  });
})(window.BFCO);
