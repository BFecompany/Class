# BF&CO. Class — Contexto de produto e briefing para o protótipo HTML

**Versão:** 1.0  
**Data:** 19/12/2026  
**Empresa:** BF&CO.  
**Produto:** BF&CO. Class  
**Produto integrado:** BF&CO. Academy  
**Etapa:** apresentação comercial e validação de conceito, anterior ao desenvolvimento do sistema.

> **Diretriz para o Claude Code:** leia este documento integralmente antes de começar. O objetivo é criar uma apresentação HTML interativa, premium, visualmente consistente com o Design System BF&CO. e capaz de demonstrar a futura plataforma a gestores da educação. Não construir um sistema de produção nesta etapa.

## 1. Contexto estratégico

A BF&CO. atua em consultoria, gestão de processos e desenvolvimento de soluções tecnológicas. Sua missão com este projeto é ampliar o alcance positivo da tecnologia na educação, começando por redes municipais do interior de São Paulo.

A pesquisa de oportunidade municipal da empresa priorizou Quadra, Cesário Lange e Porangaba. A decisão dos sócios foi começar por uma solução educacional que pudesse ser reaproveitada entre municípios, em vez de construir um sistema diferente para cada prefeitura. As cidades são mercados-alvo para prospecção, não clientes confirmados.

A BF&CO. Class deve nascer como uma plataforma de gestão e relacionamento escolar: um núcleo comum, configurável para redes municipais, potencialmente adaptável a redes estaduais e a escolas particulares menores. O foco inicial é a educação pública; o conceito não prevê mensalidades, cobranças, pagamentos, boletos ou módulos de gestão financeira.

A BF&CO. Academy, outra frente de produto da empresa, complementa a Class com conteúdo educacional online desenvolvido pela BF&CO. A Academy também pode existir como marca e negócio independente da Class.

### Mensagem central

**BF&CO. Class — Conectando a educação ao futuro.**

A plataforma conecta gestão da educação, rotina escolar, professores, famílias e estudantes. A Academy agrega oportunidades de formação complementar para que os estudantes explorem competências aplicadas à vida, à tecnologia e ao mundo do trabalho.

### Três pilares

| Pilar | Proposta de valor |
|---|---|
| Gestão | Centralizar a organização administrativa, pedagógica e operacional das escolas e a visão consolidada da rede. |
| Conexão | Aproximar escola e família por agenda, comunicados, acompanhamento da vida escolar e canais institucionais de atendimento. |
| Formação | Disponibilizar cursos livres online da BF&CO. Academy, complementares ao currículo, adequados à faixa etária e com possibilidade de certificado de conclusão. |

Não apresentar redução de custos, aumento de rendimento, impacto social, adesão ou qualquer outro resultado como fato comprovado. São benefícios pretendidos, a medir após eventual piloto.

## 2. Regra fundamental: currículo oficial x formação complementar

Esta seção corrige e esclarece a interpretação de exemplos apresentados na versão conceitual em PDF. Tem precedência sobre qualquer descrição anterior da Academy.

### 2.1. Gestão do currículo existente — BF&CO. Class

- A Class organiza e registra as disciplinas, componentes, etapas, turmas, atividades, calendários, avaliações e critérios **já definidos pela rede e instituição de ensino**.
- Os administradores autorizados representam na plataforma a estrutura curricular oficial que lhes foi fornecida. A BF&CO. não determina quais matérias são ensinadas, não altera a grade curricular e não propõe novas disciplinas obrigatórias.
- A Class apoia a execução dos processos escolares; não deve ser apresentada como substituição dos currículos, documentos, sistemas ou procedimentos oficiais de uma rede.
- Integrações, requisitos administrativos e regras de cada instituição serão validados antes do desenvolvimento de um piloto.

### 2.2. Formação extracurricular online — BF&CO. Academy

- A Academy é um ambiente de **cursos livres online e formação complementar**, produzido e disponibilizado pela BF&CO. 
- Os cursos podem ser explorados pelos estudantes conforme faixa etária, etapa escolar, regras de participação da rede e autorização/configuração aplicável. Não são matérias adicionadas à grade oficial.
- A experiência educacional é online: videoaulas, textos, demonstrações, atividades interativas, exercícios de conhecimento, projetos digitais e avaliações de conclusão.
- O exemplo de robótica com blocos foi utilizado como inspiração sobre acesso precoce à tecnologia em escolas particulares. Não é uma proposta de fornecer LEGO, kits de robótica, laboratórios, professores presenciais ou introduzir robótica como disciplina pública. Um eventual curso infantil pode abordar lógica, criatividade, sequências ou fundamentos de robótica com simulações digitais apropriadas à idade.
- A BF&CO. será responsável por desenvolver e organizar os cursos, com catálogo e pacote ainda a serem definidos e validados pelos sócios. Exemplos neste documento são ilustrativos, não uma lista de cursos já gravados ou contratados.
- A visão de produto inclui emissão de certificados de conclusão pela BF&CO. para cursos livres elegíveis, após cumprimento dos critérios do curso. Requisitos de oferta, emissão, identificação e validação dos certificados precisam ser confirmados antes do lançamento.
- Usar os termos **“curso livre online”**, **“formação complementar”** e **“curso preparatório de competências”**. Não vender a proposta como habilitação técnica regulamentada, diploma técnico oficial, graduação ou certificação reconhecida automaticamente por órgãos públicos.
- O progresso e os certificados da Academy permanecem separados das notas, da presença, do histórico e dos critérios de aprovação da educação regular.
- Não confundir certificado com promessa de emprego. A proposta é apoiar a exploração de carreiras, o aprendizado de competências e a construção de um repertório para oportunidades futuras.

### 2.3. Exemplo prático de separação

Um professor lança a atividade de Matemática já prevista no planejamento da escola, e essa atividade aparece na agenda da família e do estudante. Em outro menu, “Academy”, o estudante acessa um curso online ilustrativo de Fundamentos de Tecnologia. O registro do curso, seu progresso e eventual certificado ficam exclusivamente na área de formação complementar. Nenhum deles modifica a nota da disciplina de Matemática.

## 3. Entregável esperado nesta etapa

Criar uma apresentação em HTML de alta qualidade, navegável e interativa, em português do Brasil. Ela precisa funcionar como material comercial para uma reunião presencial com prefeito, secretário de Educação, diretor ou equipe técnica e também permitir exploração autônoma.

A apresentação tem duas camadas conectadas:

1. **Apresentação institucional:** narrativa visual de produto, problema/oportunidade, três pilares, públicos, diferenciais, Academy, impacto pretendido, implantação e white label.
2. **Demonstração de produto:** protótipo visual com navegação entre os cinco perfis e suas principais telas, usando dados fictícios coerentes e interações locais simuladas.

Não produzir apenas uma landing page com caixas descrevendo recursos. A intenção é que o gestor veja como uma pessoa entraria no ambiente, navegaria, consultaria e realizaria ações típicas de cada rotina.

### Limites técnicos e de escopo

- O HTML é um protótipo comercial, não um aplicativo pronto.
- Preferir uma entrada `index.html` com CSS/JS/ativos locais; pode ser uma estrutura estática organizada em arquivos separados, se facilitar a qualidade e manutenção. Não exigir backend.
- Sem autenticação real, banco de dados, API, integrações externas, registro de usuários reais, notificações realmente enviadas, pagamentos ou emissão de certificado real.
- Não armazenar dados pessoais. Usar apenas dados fictícios incluídos no código. Estados transitórios em memória são suficientes.
- Não depender de acesso externo para renderizar a demonstração se os ativos puderem ser empacotados localmente. Fontes/ícones devem ter fallback.
- Toda simulação deve ser reversível por uma ação “Reiniciar demonstração”.
- Manter a indicação discreta e permanente **“Demonstração · dados fictícios”** nas telas com registros e indicadores. Em ações simuladas, responder com confirmação honesta: “Atividade publicada na demonstração”, “Solicitação simulada”, etc.
- Mostrar os módulos planejados, sem prometer que já existem, que a BF&CO. presta serviços a alguma das cidades ou que há contrato público estabelecido.

### Formato recomendado da navegação da apresentação

Um cabeçalho enxuto com marca, acesso à apresentação, “Explorar plataforma” e seleção de perfil de demonstração. A narrativa inicial deve ser bem diagramada, com âncoras ou etapas e opção de modo apresentação/tela cheia se conveniente. Dentro do protótipo, usar o shell de aplicação descrito na seção 14.

Permitir alternar entre **Secretaria**, **Gestão escolar**, **Professor**, **Família** e **Estudante**. Essa alternância existe apenas no ambiente de demonstração e não deve ser representada como uma permissão do futuro sistema real.

## 4. Arquitetura de experiência

| Perfil | Ambiente prioritário | Visibilidade conceitual |
|---|---|---|
| Secretaria de Educação | Desktop/web | Rede e unidades vinculadas, indicadores consolidados e administração autorizada. |
| Direção, coordenação e secretaria escolar | Desktop/web | Dados da própria escola e funções conforme atribuição. |
| Professor | Desktop/web, interface responsiva | Turmas e estudantes sob sua responsabilidade, diário, atividades e comunicação institucional. |
| Família/responsável | Mobile-first, web responsiva | Somente estudantes cujo vínculo esteja autorizado. |
| Estudante | Mobile/web, experiência conforme idade | Próprias informações e conteúdo autorizado; navegação adequada à etapa de ensino. |

A Academy aparece como ambiente integrado, com visão do estudante e, quando autorizado, acompanhamento de progresso agregado ou individual por responsáveis e equipe escolar. A produção e administração dos cursos pela BF&CO. é um processo separado das atribuições escolares.

### Modelo conceitual da rede

Rede de ensino → escolas → anos letivos → etapas/séries → turmas → disciplinas/componentes oficiais → professores e estudantes.

O responsável legal pode estar vinculado a mais de um estudante, inclusive em unidades diferentes conforme regras da rede. Um professor pode atuar em mais de uma turma/escola quando autorizado. Evitar que a troca de contexto misture dados entre escolas ou perfis.

## 5. Secretaria de Educação — visão macro da rede

### 5.1. Painel de rede

- Quantidade de escolas, estudantes, turmas, profissionais, contas de responsáveis vinculadas.
- Estudantes por etapa, série, unidade e turno; capacidade e ocupação das escolas.
- Frequência por unidade, turma e período, evolução agregada da aprendizagem e movimentações de matrícula.
- Comparativo de unidades, evolução mensal, filtros por unidade, etapa e período.
- Visão dos serviços (merenda, transporte, manutenção, materiais e projetos).
- Participação em cursos complementares da Academy e conclusões (se a instituição tiver acesso ao módulo).
- Pendências administrativas, demandas, planos de ação, responsáveis e prazos.
- Relatórios e exportações conceituais. No protótipo, não gerar documentos oficiais.

### 5.2. Gestão da rede

- Listagem e detalhes das unidades: nome, etapa de atendimento, turnos, responsável, salas, capacidade e situação.
- Visualização da distribuição de turmas, matrículas, remanejamentos, transferências e vagas conforme dados autorizados.
- Alocação de professores e profissionais, disciplinas, cargas e vínculos.
- Configurações da rede, perfis de acesso e parâmetros por unidade.
- Comunicados gerais ou segmentados para unidades e públicos adequados.
- Visão consolidada de atendimento e solicitações operacionais.
- Planos de ação e acompanhamento de demandas, sem classificação punitiva de alunos ou professores.

### 5.3. Telas demonstrativas

- “Visão geral da rede” (KPIs, gráfico de frequência por escola, tabela de unidades e demandas).
- “Escolas” (busca, filtros, capacidade e detalhe de uma unidade).
- “Indicadores” (filtros de período/unidade, gráficos legíveis e leitura de contexto).
- “Planos de ação” (lista de acompanhamento e estados).
- “Academy na rede” (participação e progresso, em painel separado do currículo regular).

A unidade selecionada deve levar diretamente à visão da escola no modo demo. Não exibir dados individuais sensíveis na visão macro. Alertas de frequência ou aprendizagem são sinais para análise humana, não diagnósticos, rankings ou decisões automáticas.

## 6. Direção, coordenação e secretaria escolar — visão micro

### 6.1. Dashboard diário

- Total de estudantes, turmas, professores, frequência do período e agenda.
- Eventos, reuniões, provas, atividades e prazos.
- Pendências de documentos, justificativas, diários e solicitações.
- Acesso rápido aos principais fluxos e avisos operacionais.

### 6.2. Cadastro escolar

**Unidade e organização:** dados da escola, ano letivo, turnos, salas, capacidade, séries/etapas, turmas, horários e calendários.

**Alunos:** cadastro, matrícula, turma, histórico, contatos autorizados, documentos, vínculos com responsáveis, situação de matrícula, movimentações e registros administrativos. Dados sensíveis têm acesso restrito.

**Profissionais:** professores, coordenação, direção, funcionários, função, disciplina, carga horária, lotação, disponibilidade e vínculos.

**Turmas:** criação e edição conforme estrutura da rede, alocação de sala, professor, turma e estudantes, lista de chamada e grade de horários.

### 6.3. Matrículas e documentos

- Cadastro de novas matrículas, renovação, alteração de turma, transferências e acompanhamento da documentação.
- Solicitação, acompanhamento e processamento de declarações, comprovantes e históricos conforme as regras da instituição.
- Fluxos de aprovação, pendências, situações e registros de alterações.
- Importação e exportação conceituais; requisitos de integração com sistemas oficiais a validar.

### 6.4. Coordenação pedagógica

- Calendário letivo, períodos/bimestres e estrutura curricular preexistente.
- Planos de aula, objetivos, avaliações, atividades, provas, trabalhos e projetos da escola.
- Controle de frequência e diários, notas, critérios de avaliação, recuperação, fechamento e boletins.
- Conselhos de classe, registros pedagógicos, encaminhamentos e acompanhamento individual com acesso restrito.
- Registro administrativo de apoio à inclusão, adaptações e atendimento individualizado apenas por profissionais habilitados/autorizados.
- Acompanhamento da atualização de diários e atividades, com apoio às equipes.
- Formação Academy em área separada, sem criar matéria ou alterar a grade.

### 6.5. Comunicação e rotina

- Comunicados da escola, eventos e calendário compartilhado.
- Reuniões com responsáveis, agendamentos e confirmações.
- Publicação de material institucional e galeria de eventos restrita ao público autorizado.
- Gestão de mensagens recebidas, solicitações, justificativas, permissões e encaminhamentos.
- Operações escolares (seção 10).

### 6.6. Telas demonstrativas

- Dashboard da escola: agenda, indicadores, alertas e pendências.
- Lista de alunos com busca, filtros por turma/situação e formulário centralizado “Novo aluno” (simulado).
- Detalhe de aluno fictício com abas: resumo, matrícula, frequência, registros acadêmicos, responsáveis; mostrar apenas dados inventados e apropriados.
- Lista de turmas em cards ou tabela: série, turno, sala, responsável, alunos/capacidade; detalhe da turma.
- Lista de profissionais com filtros por função e vínculo.
- Coordenação pedagógica: períodos, calendário e acompanhamento de diários.
- Central de solicitações, documentos e comunicados.
- Merenda e operações, com consulta ao cardápio semanal.

## 7. Professor — rotina pedagógica

O professor precisa executar ações cotidianas rapidamente, sem navegar por menus administrativos que não fazem parte do seu trabalho.

### Funcionalidades propostas

- Painel “Meu dia”, com próximas aulas, turmas, agenda, tarefas e pendências.
- Lista das próprias turmas e disciplinas/componentes oficiais.
- Chamada e registro de presença, ausência e justificativa conforme regras da rede.
- Diário de classe: conteúdos ministrados, observações pedagógicas, atividades, planejamento e registros de aula.
- Criação e publicação de tarefa, trabalho, atividade complementar da disciplina existente ou material de apoio.
- Materiais em texto, arquivo PDF, vídeo ou link previamente autorizado.
- Data de entrega e publicação, visibilidade, acompanhamento de entregas e devolutiva pedagógica.
- Calendário de provas, trabalhos, projetos, eventos e atividades externas da escola.
- Registro de notas, avaliações e recuperação; publicação ao estudante/família somente quando prevista.
- Fotos de eventos e atividades escolares, com acesso restrito, moderação e autorizações aplicáveis.
- Registro de observações e solicitações de apoio à coordenação em ambiente reservado.
- Mensagens institucionais com responsáveis, solicitação de reunião, respostas e encaminhamentos.
- Consulta aos comunicados da escola e acompanhamento de agenda.

### Telas demonstrativas

1. “Meu dia” / “Minhas turmas”.
2. “Diário de classe” com tabela de alunos fictícios e controle de situação de presença.
3. “Atividades” e formulário centralizado “Nova atividade”: turma, disciplina, título, descrição, prazo e anexo fictício.
4. “Avaliações” com registro e visualização de notas ilustrativas.
5. “Agenda” com calendário semanal/mensal.
6. “Mensagens” com conversas simuladas entre professor e responsável, histórico e contexto da turma.

### Fluxo essencial para o demo

Selecionar turma → abrir diário → marcar presença → salvar registro fictício. Em seguida, publicar uma atividade de disciplina existente → exibir a atividade no calendário da família → abrir o portal do estudante para consultar a mesma atividade. Esse fluxo demonstra a integração entre perfis.

## 8. Família / responsáveis — experiência mobile-first

A visão da família é reduzida e objetiva. A interface deve ser tão clara no celular quanto na apresentação em desktop, com botões confortáveis, linguagem simples e sem jargões técnicos.

### Funcionalidades propostas

- Página inicial com estudante selecionado, próximos compromissos, comunicados, frequência do período, resumo da rotina e merenda.
- Alternância entre filhos/estudantes autorizados. Nunca misturar boletins, mensagens ou notificações de pessoas diferentes.
- Agenda diária, semanal e mensal: provas, entregas, eventos, reuniões e atividades.
- Boletim, avaliações e frequência com apresentação clara, conforme publicação pela escola.
- Consulta de tarefas, instruções, materiais escolares e prazos.
- Cardápio da merenda diária e semanal.
- Informação sobre transporte escolar: horários, avisos de mudança e pontos de referência autorizados; sem mapa com localização individual de menores.
- Mural de avisos da escola e da rede, confirmação de leitura.
- Galeria restrita de fotos de atividades/eventos, somente quando autorizada.
- Canal de contato com professor, coordenação e secretaria: dúvidas, retornos, agendamentos e solicitações.
- Justificativas de ausência, solicitações de documentos e acompanhamento de situação.
- Autorizações e confirmações de participação quando previstas.
- Consulta do progresso da Academy quando autorizado, distinguindo-o da aprendizagem curricular.
- Preferências de notificações e canais alternativos de atendimento quando a família não usa o aplicativo.

### Navegação mobile sugerida

Barra inferior: **Início · Agenda · Mensagens · Mais**. No topo: identificação institucional e seletor de estudante. O menu Mais reúne boletim, frequência, merenda, documentos, solicitações, galeria autorizada, transporte, Academy e configurações.

### Telas que precisam aparecer

- Início e resumo do filho.
- Agenda interativa com filtro de eventos e detalhe do compromisso.
- Mensagens com exemplo de conversa sobre atividade/reunião.
- Boletim/frequência (somente dados fictícios).
- Cardápio do dia e da semana.
- Progresso Academy separado.

Exibir a versão mobile em um mockup de aparelho quando o usuário estiver na apresentação desktop. Em telas menores, permitir usar o próprio layout mobile sem moldura de dispositivo, sem zoom obrigatório e sem rolagem horizontal.

## 9. Estudante — ambiente próprio de aprendizagem

Adaptar a densidade e os recursos à idade/etapa. Para crianças mais novas, preferir experiência simples, acompanhada pelo responsável e controles apropriados; para adolescentes, oferecer mais autonomia educacional dentro das regras da escola.

- Página inicial com “Minha jornada”, atividades próximas, avisos e materiais.
- Disciplinas e grade curricular existente, com agenda de aulas/atividades.
- Caderno digital e acervo de materiais autorizados.
- Consulta de orientações, tarefas, prazos e entregas.
- Acompanhamento de notas e devolutivas liberadas, sem comparação pública entre estudantes.
- Biblioteca digital ou consulta aos recursos da escola.
- Aba independente “Academy”: cursos complementares, trilhas disponíveis, progresso, projetos e certificados elegíveis.
- Portfólio educacional opcional, privado, com atividades e projetos próprios.
- Orientação para estudos e exploração de carreiras em conteúdo apropriado à idade.
- Não criar redes sociais abertas, perfis públicos, ranking de alunos, mensagens privadas irrestritas entre adultos e menores ou coleta de informações desnecessárias.

**Telas do protótipo:** Minha jornada, atividades, agenda, biblioteca/materiais, Academy/catálogo e meus cursos, certificado demonstrativo.

## 10. Operações escolares

Demonstrar como a tecnologia também ajuda a organizar serviços essenciais da escola, com ativação modular conforme a necessidade da rede.

| Módulo | Funcionalidades planejadas |
|---|---|
| Merenda | Planejamento diário/semanal por responsável habilitado, status rascunho/revisão/publicado, cardápio para famílias, registros de execução, quantidade servida, consumo, estoque e desperdício; restrições alimentares somente em acesso autorizado. |
| Transporte | Cadastro de rotas, horários, pontos de referência, cobertura e estudantes atendidos para equipe autorizada; avisos de mudanças às famílias. Sem expor localização individual em tempo real. |
| Patrimônio e materiais | Inventário, categorias, disponibilidade, movimentações, solicitações, reposição e registros de entrega. |
| Manutenção | Chamados, abertura, prioridade, responsável, prazo, status e histórico de atendimento. |
| Biblioteca | Catálogo, empréstimos, devoluções, situação de recursos e materiais digitais autorizados. |
| Espaços e recursos | Cadastro de salas/espaços/equipamentos e reservas internas. |
| Serviços de apoio | Achados e perdidos, solicitações internas, registros operacionais, organização de eventos e autorizações. |

**Demonstração mínima:** tela de merenda semanal com status e card de execução/estoque e a correspondente consulta mobile da família. Mostrar manutenção ou transporte em uma segunda tela funcional simulada. Os demais módulos podem ter telas de listagem representativas ou mapa de funcionalidades, sem prometer implementação.

Os cardápios são dados visuais fictícios; o planejamento real cabe aos profissionais responsáveis.

## 11. Comunicação institucional

A comunicação é transversal à Class.

- Avisos da rede/escola: público-alvo, data, categoria, anexos, publicação agendada quando pertinente e confirmação de leitura.
- Central de atendimento: professor, coordenação, direção e secretaria; vínculo com turma/estudante e encaminhamento.
- Histórico de mensagens e solicitações, com regras de acesso, retenção e atendimento.
- Notificações de novos comunicados, atividades, eventos, documentos e respostas; preferências configuráveis.
- Agendamento e confirmação de reuniões.
- Calendário compartilhado e autorizações conforme procedimentos institucionais.
- Galeria de fotos de eventos com acesso por público autorizado e controle de publicação, sujeita às permissões aplicáveis.

**Proteção:** não oferecer chat adulto-menor privado irrestrito. Mensagens sobre estudantes transitam em canais institucionais adequados, com responsáveis e/ou profissionais autorizados, supervisão e encaminhamento. Não expor telefones pessoais, documentos, fotos ou informações escolares em páginas públicas.

## 12. BF&CO. Academy — formação complementar

### 12.1. Visão de produto

A Academy deve ser um dos principais diferenciais da apresentação. Mostrar como uma instituição pública pode, além de organizar seus processos, disponibilizar às comunidades escolares um canal de formação complementar online.

O plano de produto é que a BF&CO. produza e mantenha seus próprios cursos, com conteúdo estruturado, linguagem apropriada, trilhas e critérios de conclusão. As escolas não precisam criar novas disciplinas nem inserir atividades da Academy em seu currículo. O modelo de catálogo, duração, participação, acessibilidade, ofertas e certificação será refinado pelos sócios e pelas redes interessadas.

### 12.2. Linhas ilustrativas (nomes e idades sugeridos)

| Linha | Público indicativo | Exemplos de temas de cursos livres digitais |
|---|---|---|
| Academy Kids | 6–10 anos | Criatividade digital, lógica e sequências, fundamentos lúdicos de tecnologia, colaboração, organização de tarefas e escolhas conscientes. |
| Academy Junior | 11–14 anos | Pensamento computacional, introdução à programação, cidadania digital, organização de projetos, comunicação, planejamento simples de recursos. |
| Academy Future | 15–17 anos, especialmente ensino médio | Princípios de tecnologia, IA responsável, comunicação, marketing e CRM introdutórios, processos, administração, educação financeira responsável, projetos e preparação para oportunidades de estudo e trabalho. |
| Academy Professional | Adultos, oferta independente | CRM, marketing, gestão, tecnologia e processos, em um produto/experiência própria, fora da oferta escolar. |

As faixas etárias não são uma regra curricular e devem ser validadas com a equipe pedagógica. A prioridade comercial da Academy Future é oferecer repertório e preparação complementar aos estudantes que estão se aproximando do fim do ensino médio. Os temas, nomes e cargas horárias não foram fechados.

### 12.3. Estrutura e recursos de uma experiência de curso

- Catálogo por linha/idade, tema, nível introdutório e duração ilustrativa.
- Card de curso: nome, descrição breve, objetivos de aprendizagem, módulos, duração estimada, status.
- Página de detalhes do curso com conteúdo, requisitos e critérios de conclusão.
- Iniciar/continuar curso, navegação por módulos e aulas.
- Player ilustrativo para videoaula (sem usar vídeos de terceiros como se fossem conteúdo próprio).
- Texto, material de apoio, exercícios interativos, questionários e projetos digitais.
- Feedback de conclusão e progresso por módulo e trilha.
- Histórico de cursos iniciados/concluídos, projetos e portfólio privado.
- Certificado quando o estudante cumprir os critérios previstos; modelo conceitual com aluno fictício, título de curso livre, carga horária, data, emissor BF&CO. Academy e campo para código de validação. Não gerar um certificado oficial nem um QR funcional nesta demonstração.
- Acompanhamento autorizado para familiares/equipe escolar: participação, progresso e conclusão; dados consolidados da rede.
- Sem veiculação de publicidade para estudantes, compra de cursos, cobrança de famílias, gamificação compulsiva ou encaminhamento a ofertas comerciais de adultos.

### 12.4. Telas da Academy

1. **Home Academy:** proposta de valor, trilhas Kids/Junior/Future, “Continuar aprendendo” e catálogo.
2. **Catálogo:** cards com filtros por faixa etária/tema; no modo estudante, mostrar apenas a linha adequada à etapa/idade fictícia.
3. **Detalhe de curso:** objetivos, módulos e botão “Iniciar curso” ou “Continuar”.
4. **Ambiente de aula:** cabeçalho do curso, menu lateral de módulos, área de vídeo ilustrativa ou conteúdo digital de amostra produzido para o demo, atividade simples e botão “Concluir etapa”.
5. **Minha formação:** progresso, cursos concluídos e projetos.
6. **Certificados:** card de certificado demonstrativo + visualização do documento marcado como “MODELO ILUSTRATIVO — SEM VALIDADE”.
7. **Visão de rede/operação:** indicadores fictícios de participação, conclusão e temas utilizados, apartados dos resultados escolares regulares.

Exemplo de demonstração: estudante de ensino médio acessa “Princípios de tecnologia” → vê dois ou três módulos de exemplo → marca uma etapa simulada como concluída → progresso local é atualizado → consulta o exemplo de certificado (sem emissão real). A versão Kids pode ser demonstrada como catálogo separado e conteúdo lúdico online, sem sugerir aulas presenciais ou aquisição de equipamentos.

### 12.5. Relação com a marca BF&CO.

A Class é a infraestrutura de gestão escolar. A Academy é a frente de conteúdo e formação complementar. No produto white label, a instituição pode manter sua identidade na Class, enquanto a origem dos cursos/certificados Academy é identificada claramente como BF&CO. Academy, conforme ajuste contratual futuro. A Academy Professional é uma operação distinta e não deve aparecer como oferta comercial destinada a menores.

## 13. Indicadores, visualização e dados fictícios

O HTML deve ter big numbers e gráficos úteis, sem apresentar resultados não comprovados. Não adicionar a população real dos municípios, valores de orçamento, faturamento ou projeções de contratos sem fonte/estudo próprio validado. As métricas abaixo são inventadas apenas para demonstrar a interface.

### 13.1. Cenário visual sugerido

Rede fictícia: **Rede Municipal Exemplo**.

| Indicador ilustrativo | Valor |
|---|---:|
| Escolas | 8 |
| Estudantes com matrícula ativa | 3.420 |
| Turmas | 142 |
| Professores | 186 |
| Contas de responsáveis vinculadas | 2.860 |
| Contas de responsáveis que acessaram no período | 2.031 (~71% das contas vinculadas) |
| Estudantes ativos na Academy | 640 (~19% dos estudantes da rede) |
| Conclusões de cursos Academy | 286 |
| Horas de aprendizagem registradas na Academy | 4.820 h |

Escola selecionada: **Escola Municipal Horizonte** (fictícia). Exemplo: 428 estudantes, 18 turmas, 2 turnos, frequência de 94,8% no período representativo. Turma “5º ano A”, professor “Professor(a) 01”, aluno “Estudante 01”, responsável “Responsável 01”. Para a Academy Future, usar um estudante fictício do ensino médio; diferenciar estes perfis no modo demonstração.

Usar dados coerentes entre telas, especialmente a atividade publicada, a data na agenda, a turma selecionada e o cardápio. Se criar novas estatísticas ou registros, usar valores demonstrativos internamente consistentes.

### 13.2. Visualizações

- Barras horizontais comparando frequência de unidades fictícias no mesmo período, com porcentagens e escala legível.
- Série de evolução de frequência ou registros de aula por mês fictício, se houver dados definidos para o cenário.
- Distribuição por turma/etapa ou capacidade x ocupação.
- Pendências por situação, com legenda, números e texto (não apenas cor).
- Uso e adesão de responsáveis, participação Academy e conclusões. Distinguir alunos ativos, cursos concluídos, horas e contas de responsáveis; não somar essas métricas como se fossem pessoas únicas.
- Barras de progresso por curso com porcentagens visíveis.
- Exportação, filtros e visualização de relatório apenas simulados.

### 13.3. Perguntas para gestores

| Informação | Pergunta de gestão |
|---|---|
| Ocupação e matrículas | Onde existe demanda por turmas, salas e espaços? |
| Frequência | Onde a escola precisa acompanhar ausências? |
| Registros pedagógicos | Como está a atualização dos diários e atividades? |
| Adoção da comunicação | As famílias conseguem acompanhar a rotina? |
| Operações | Quais demandas e serviços precisam de atenção? |
| Academy | Quais trilhas têm maior participação e conclusão? |

Não utilizar indicadores como diagnóstico individual, classificação automática, ranking punitivo ou promessa de melhoria. Qualquer leitura de acompanhamento exige contexto e decisão humana.

## 14. Design System BF&CO. — implementação visual

### 14.1. Fontes de referência e hierarquia

- `DESIGN_SYSTEM_BFCO(2).md` — versão 2.1 de 19/12/2026. É a referência visual principal. Em caso de conflito, prevalecem as seções 10 e 11 (linguagem visual v3 e adoção por outros produtos).
- `BFCO_Class_Apresentacao_do_Produto.pdf` — referências narrativas e de composição de telas, não um template para copiar pixel a pixel. A correção curricular/Academy deste documento prevalece sobre exemplos ambíguos no PDF.
- Se o Design System integral estiver disponível junto ao briefing, ler antes de escrever CSS. O produto Class deve usar a mesma fundação visual, não os módulos ou dados de Source/Campaign.
- A configuração white label é uma exceção deliberada para a Class, não uma alteração da política de marca de outros produtos BF&CO.

### 14.2. Identidade e tokens

Marca default: quadrado sólido azul `#0A43D6`, sem raio, sem símbolo/letras internas; wordmark em Tinos, **BF&CO.** em peso 700 e Class em peso regular. Alinhamento da base do quadrado com a base do wordmark e espaçamento previsto pelo DS. Usar o ativo oficial da empresa quando disponibilizado; não inventar outro logo.

| Grupo | Valores principais |
|---|---|
| Marca | navy `#0A1D4D`; navy secundário `#16306B`; azul primário `#0A43D6` |
| Ação | hover `#0833A8`; azul claro `#E8EEFD`; fundo de ação `#F3F6FE` |
| Superfícies | bg `#F4F6FA`; surface `#FFFFFF`; surface-2 `#F8FAFC` |
| Bordas | `#DFE4EC`; internas `#EBEEF4`; hover `#B9C6EA` |
| Texto | corpo `#0B1220`; secundário `#334155`; descrição `#64748B`; discreto `#94A3B8` |
| Navy claro | `#E6EAF5` |
| Raios | 6px controle pequeno, 8px botão/campo, 12px cartão/dropdown, 16px modal |
| Espaçamento | escala 4, 8, 12, 16, 20, 24px |
| Sombras | cartão `0 1px 2px rgba(10,29,77,.05)`; dropdown `0 6px 20px rgba(10,29,77,.10)`; modal `0 24px 60px rgba(10,29,77,.22)` |
| Fontes | Tinos (títulos, títulos de cards/modais, números grandes e marca); IBM Plex Sans (interface, tabelas, botões, menu, texto); IBM Plex Mono (códigos e valores técnicos) |
| Ícones | Material Symbols Outlined conforme DS; com rótulos acessíveis |

Concentrar cores, raios, espaçamento, sombra e typografia em propriedades CSS compartilhadas em `:root`. Não codificar literais repetidos nas telas.

### 14.3. As três linguagens visuais do DS

1. **Família:** tipo do elemento; cor + ícone em quadrado arredondado.
2. **Situação:** estado real da informação; pílula com ícone e texto.
3. **Andamento:** barra de progresso ou etapas numeradas.

Sugestão de mapa de famílias para Class (a validar como decisão específica deste produto):

| Família | Token cromático | Exemplos |
|---|---|---|
| Estrutura/gestão da rede | Navy | Escolas, turmas e configurações acadêmicas |
| Alunos e famílias | Ciano `#0891B2` | Cadastros, responsáveis e acompanhamento |
| Pedagogia/Academy | Violeta `#7C3AED` | Diários, atividades e formação complementar |
| Comunicação | Rosa `#DB2777` | Agenda, mensagens e comunicados |
| Operações | Laranja `#EA580C` | Merenda, transporte, patrimônio, manutenção |
| Equipe/sistema | Slate `#64748B` | Profissionais, configurações e apoio |

Usar fundos e contrastes do DS; cor de família fica restrita a quadrados de ícone e selos de classificação, não invadir botões, links, bordas de cartões ou textos corridos. Situação usa verde `#15803D` (feito/ativo), vermelho `#C62828` (erro/bloqueio), âmbar `#B45309` (pendência), azul `#0A43D6` (em andamento) e cinza neutro (arquivado/inativo). Pílulas não podem depender apenas da cor. 

### 14.4. Direção da apresentação

- Aparência institucional sofisticada, sóbria, contemporânea e legível. Capa navy, tipografia serifada de grande escala, espaço em branco, destaques azuis e telas de produto.
- A narrativa deve ser visual: diagramas simples para arquitetura/pilares; comparações lado a lado; protótipos de interface reais no HTML; gráficos de barras e big numbers. Não usar ilustração decorativa, fotos aleatórias, excessos de ícones e números ornamentais, gradientes decorativos ou efeitos chamativos.
- Na parte institucional, títulos com hierarquia clara; usar navy para momentos de abertura/fechamento. Na interface do produto, superfícies neutras e claras.
- Evitar longos blocos de texto que repetem os mockups. A apresentação deve permitir entender o benefício em poucos segundos e explorar detalhes quando necessário.

### 14.5. Shell desktop da aplicação

- Sidebar navy de referência 244px, opção de recolher para 80px, marca no topo e mapa de navegação conforme perfil.
- Item ativo azul primário cheio, texto branco e cantos de 8px. Menu em IBM Plex Sans; não usar a régua vertical do antigo DS como ativo.
- Topbar clara de referência 60px, título Tinos, contexto da escola/rede, sino, avatar fictício e identificação do perfil.
- Notificações em popover abaixo do sino, não em página ou drawer direito.
- Conteúdo em fundo neutro, cards brancos com borda e sombra sutil, grids responsivos e alinhados.
- Tabelas: cabeçalho claro, texto secundário, divisórias finas, busca/filtros, estados e ações contextuais.
- Um botão primário por vista; demais ações secundárias. Filtros selecionados navy cheio.
- Formulários e detalhes longos em janelas/modal centralizados, com cantos 16px, área de conteúdo rolável, cabeçalho/rodapé próprios, foco e fechamento por Escape. Não abrir drawer pela direita.
- Painel contextual à esquerda quando útil. Implementar menus com teclado, foco visível e rótulos claros.
- Estados vazio, aviso, carregamento simulado e sucesso coerentes. Toast breve para ações locais.

### 14.6. Shell mobile

- Interface leve, áreas de toque confortáveis, cards condensados, labels visíveis, navegação inferior no contexto de família/estudante.
- Cabeçalho com identidade institucional, estudante selecionado e notificações.
- Usar mesmos tokens, tipografia e códigos de situação que o desktop, simplificando a densidade.
- Testar largura de aproximadamente 360–430px e não depender de efeitos hover.

### 14.7. White label

Demonstrar um seletor visual entre:

- **BF&CO. Class:** identidade default.
- **Rede Municipal Exemplo:** nome e identidade institucional fictícios.

Não utilizar brasão real ou identidade oficial de prefeitura sem ativo fornecido e autorização. No demo, trocar título/marca e, opcionalmente, o tema institucional por CSS variables que preservem contraste e consistência. Não remeter dados para nenhum ambiente externo. A estrutura e os módulos permanecem iguais. Identificar a BF&CO. como desenvolvedora da tecnologia em locais apropriados; a atribuição de marca Academy dos cursos é uma definição a ajustar.

## 15. Mapa de navegação e prioridades da apresentação

Abaixo, a prioridade P0 corresponde ao que precisa estar bem navegável na primeira versão HTML. P1 representa telas de apoio que enriquecem a apresentação; não é um cronograma de implementação real.

| Perfil | Navegação P0 | Navegação P1 / detalhes |
|---|---|---|
| Secretaria | Visão geral, escolas, indicadores | Matrículas, equipe, planos de ação, serviços, relatórios, Academy, educação inclusiva (§22) |
| Gestão escolar | Início, alunos, turmas, pedagógico, agenda, comunicação, merenda | Equipe, documentos, transporte, manutenção, biblioteca, configurações, inclusão e PEI (§22) |
| Professor | Início, minhas turmas, diário, atividades, agenda e mensagens | Avaliações, materiais, projetos, reuniões, apoios da turma e atividade adaptada (§22) |
| Família | Início, agenda, mensagens, boletim/frequência, merenda | Galeria, documentos, autorizações, transporte, Academy, plano de apoio e diário casa–escola (§22) |
| Estudante | Minha jornada, atividades, agenda, Academy | Materiais, biblioteca, avaliações e portfólio, minha rotina e cartões de comunicação (§22) |
| Academy | Catálogo, detalhe, aula, progresso, certificado de exemplo | Projetos, trilhas e visão agregada da rede |

As funcionalidades planejadas descritas neste documento devem aparecer de forma organizada, mesmo quando representadas em telas-resumo. Priorizar qualidade visual e fluidez dos fluxos principais, sem criar dezenas de links inertes.

## 16. Roteiro da reunião e narrativa do HTML

Esta é uma sequência recomendada; o apresentador deve conseguir navegar livremente e voltar aos pontos de interesse.

1. **Abertura:** BF&CO. Class — Conectando a educação ao futuro.
2. **Propósito:** uma escola conectada, uma rede integrada. Gestão, conexão e formação.
3. **Arquitetura de públicos:** cinco perfis, um núcleo de informação com visibilidades diferentes.
4. **Secretaria:** mostrar o panorama da educação, escolas, indicadores, prioridades e plano de ação.
5. **Gestão escolar:** abrir a unidade, navegar por alunos, turmas, agenda e coordenação.
6. **Professor:** demonstrar presença, uma atividade e calendário compartilhado.
7. **Família:** alternar para o celular, mostrar a mesma atividade, agenda, merenda, boletim e contato direto institucional.
8. **Estudante:** consultar conteúdo escolar e transitar para o ambiente separado da Academy.
9. **Academy:** apresentar as linhas Kids, Junior e Future, abrir um curso online, mostrar a jornada e o certificado meramente ilustrativo.
10. **Inclusão e acessibilidade (§22):** a mesma plataforma para todos — rotina visual e atividade adaptada da Estudante 02, comunicado com Libras e linguagem simples para o Responsável 02, PEI acompanhado por escola e família, visão agregada na Secretaria. A plataforma registra o apoio, nunca o motivo: nenhuma informação de saúde aparece em nenhuma tela.
11. **Indicadores e impacto:** big numbers e painel demonstrativo; benefícios que podem ser medidos depois de eventual piloto.
12. **White label:** a plataforma se adapta à identidade de cada rede sem reconstruir todo o sistema.
13. **Governança e implantação:** acesso por perfil, proteção de dados, validação de processos e roadmap.
14. **Encerramento:** mostrar uma proposta de validação e próximo passo, não uma oferta contratual fechada. “Educação conectada. Oportunidades ampliadas.”

O roteiro passou de 13 para 14 passos em 26/12/2026, com a inclusão (§22). O roteiro deve destacar a Academy e a inclusão como diferenciais e a conexão entre gestão, professores e famílias como problema cotidiano que a Class pretende resolver. Evitar que a Academy pareça uma disciplina adicional ou serviço já em operação.

## 17. Matriz das interações que devem funcionar no HTML

| Interação | Comportamento esperado |
|---|---|
| Trocar perfil | Carregar menu e dashboard coerentes; indicar o perfil em uso. |
| Selecionar unidade/turma | Atualizar contexto e os registros fictícios exibidos. |
| Buscar/filtrar registros | Atualizar listas localmente e mostrar estado vazio quando necessário. |
| Abrir detalhe e formulário | Modal/área de detalhe navegável, com fechar/voltar, validação simples e foco. |
| Registrar chamada | Alterar o estado visual de presença em memória e confirmar a simulação. |
| Publicar atividade | Criar atividade fictícia no estado local e refletir na agenda/visão da família e estudante correspondentes. |
| Consultar calendário | Alterar período, abrir compromisso e visualizar descrição. |
| Simular contato | Enviar texto local fictício à conversa demo, sem rede ou envio real. |
| Trocar estudante da família | Atualizar apenas dados daquele vínculo fictício. |
| Acessar curso | Filtrar linha, abrir módulos/aula e atualizar progresso ao concluir uma etapa. |
| Ver certificado | Exibir modelo claramente marcado como ilustrativo, sem gerar credencial. |
| Ativar white label | Atualizar marca e tema de apresentação sem alterar dados. |
| Ajustar acessibilidade | Ligar modo calmo, texto ampliado, alto contraste, linguagem simples ou Libras e ver a tela mudar na hora, sem perder dados (§22.2). |
| Ouvir em voz alta | Ler o conteúdo com a voz local do aparelho; parar a qualquer momento; avisar se não houver voz em português. |
| Publicar atividade adaptada | Criar a versão adaptada para um estudante; só ele e sua família a veem (§22.7). |
| Registrar no PEI e no diário casa–escola | Gravar evolução de meta e registro do dia no estado local; refletir na família ou na escola. |
| Reiniciar demo | Restaurar dataset e estado inicial. |

Sugestões opcionais: modo fullscreen, atalho para voltar à narrativa, transições discretas com respeito a `prefers-reduced-motion` e cabeçalho que indique claramente apresentação x demonstração.

## 18. Privacidade, segurança e acessibilidade

Os itens abaixo são requisitos de projeto para eventual produto real, não recursos de segurança já implementados no HTML.

- Acesso por perfil e menor privilégio, vínculo com rede, escola, turma e estudantes autorizados.
- Autenticação e revisão de permissões, segregação de dados por instituição, trilhas de auditoria e registro de alterações.
- Coleta mínima e necessidade de informação, retenção, backup, recuperação, continuidade operacional e gestão de incidentes a definir.
- Proteção especial de dados, fotos e registros de menores. Não usar dados, imagens, documentos ou conversas reais no protótipo.
- Comunicação supervisionável por instituição, sem contatos privados irrestritos e sem exposição pública de dados escolares.
- Requisitos aplicáveis de privacidade, proteção de dados, acessibilidade, segurança e integração a validar com a rede e profissionais responsáveis antes de piloto. Não alegar conformidade certificada, integração com Educacenso ou aprovação governamental.
- Acessibilidade visual e de interação: contraste suficiente (mínimo 4,5:1 para textos normais como meta), foco visível, navegação por teclado, labels de campos, `aria-label` em botões apenas com ícone, texto junto a cores e estados, compatibilidade com zoom e leitores de tela.
- Inclusão (§22.4): sem diagnóstico, CID ou laudo nas telas; apoios e PEI com acesso restrito; nenhum estudante identificado como público da educação especial diante da turma; Secretaria só com agregados.
- Responsividade e baixo consumo de dados; nenhuma funcionalidade essencial deve depender de animações ou hover. Considerar, no produto futuro, formas alternativas de atendimento às famílias.
- Não usar `innerHTML` com conteúdo digitado sem sanitização/escape. Preferir DOM seguro e `textContent` para entradas. Mesmo o demo deve evitar carregar informações externas ou transmitir dados.

## 19. Roadmap proposto — após a apresentação

| Fase | Objetivo |
|---|---|
| 01. Conceito e demonstração | PDF e HTML interativo, dados fictícios, narrativa e validação comercial inicial. É a fase atual. |
| 02. Descoberta | Ouvir Secretaria de Educação, direção, professores e famílias. Mapear processos, grade oficial, sistemas existentes, acessos, integrações, infraestrutura e requisitos. Definir oferta Academy e critérios. |
| 03. MVP / piloto | Pactuar escopo viável: cadastros, turmas, diário, agenda, comunicação e acompanhamento familiar. Definir treinamento, suporte e forma de medir a adoção. A seleção de cursos Academy poderá fazer parte de um piloto se houver conteúdo e requisitos validados. |
| 04. Expansão | Evoluir visão de rede, módulos operacionais, catálogo Academy e certificados elegíveis, integrações validadas e adaptação a novas instituições. |

A tecnologia não precisa nascer completa em produção para ser apresentada. A primeira entrega tem função comercial e de descoberta. Escopo real, prioridades, cronograma, custos e contratação serão definidos depois das conversas institucionais e das validações necessárias.

## 20. Critérios de qualidade e aceite da demonstração

- [ ] A apresentação tem identidade BF&CO. reconhecível e utiliza o Design System v2.1, com a linguagem visual v3.
- [ ] Os cinco perfis possuem navegação distinta, com telas claras e coerentes.
- [ ] Há storytelling de produto, não apenas uma lista de funcionalidades ou uma landing page.
- [ ] Dashboard de rede, dashboard de escola, diário, atividade, agenda, família mobile, estudante e Academy são demonstráveis.
- [ ] É possível executar os fluxos locais prioritários da seção 17 e reiniciar o cenário.
- [ ] Academy é claramente um ambiente de cursos livres online BF&CO., complementar, sem alterar currículo, notas ou frequência oficial.
- [ ] Nenhuma atividade presencial obrigatória, kit de robótica ou curso formal já existente é prometido.
- [ ] O catálogo é ilustrativo e a certificação de exemplo é marcada como conceitual, não válida.
- [ ] Gráficos e big numbers trazem unidades, contexto e indicação de dados fictícios.
- [ ] A navegação white label demonstra reaproveitamento da plataforma sem usar marcas de prefeituras reais.
- [ ] Todos os controles principais funcionam ou explicam claramente o que é uma simulação.
- [ ] Não há dado pessoal real, backend, cadastro/login real, envio externo de mensagens, cobrança ou certificado emitido.
- [ ] Layout testado em desktop (ex.: 1440px, 1280px) e mobile (ex.: 390px), sem sobreposição ou conteúdo cortado.
- [ ] Legibilidade de títulos, gráficos, tabelas e estados, contraste e navegação via teclado revisados.
- [ ] A camada de inclusão (§22) é demonstrável nos cinco perfis, sem diagnóstico na tela, sem expor estudantes e com o fluxo da §22.7 funcionando.
- [ ] O HTML abre localmente de forma confiável e o projeto possui instruções simples de execução, quando necessárias.

## 21. Direção final para o Claude Code

Princípio de execução: **demonstrar concretamente como escola, rede, professor, família e estudante se relacionam por meio da Class, e como a Academy acrescenta formação complementar online sem modificar a educação regular.**

Priorizar acabamento visual, consistência entre as telas e interações úteis. Reutilizar componentes e um único dataset fictício. Não criar arquitetura de produção, autenticação real, integração com sistemas municipais ou infraestrutura financeira nesta etapa.

Entregar o HTML/protótipo navegável e revisado. As decisões não fechadas (catálogo específico, faixa etária final, implantação, identidade por cliente, modelo comercial, escopo do piloto e certificação real) devem permanecer como propostas ou configurações a validar, não fatos consumados.

**Mensagem de encerramento da apresentação:**  
BF&CO. Class — Educação conectada. Oportunidades ampliadas.  
BF&CO. — Estrutura para evoluir.

## 22. Inclusão e acessibilidade

Acrescentada em 26/12/2026, depois da primeira versão do protótipo, por decisão dos sócios. A Class precisa atingir positivamente também os estudantes que mais dependem de uma escola organizada: estudantes com deficiência, autistas, com altas habilidades e com transtornos de aprendizagem, e as famílias que também têm deficiência. A inclusão é uma camada do produto, não um módulo isolado: aparece em cada perfil, no que faz sentido para ele.

### 22.1. Para quem

- **Público da educação especial:** estudantes com deficiência (visual, auditiva, física, intelectual, surdocegueira), estudantes autistas e estudantes com altas habilidades ou superdotação.
- **Transtornos de aprendizagem:** dislexia, TDAH e outros, com acompanhamento na escola.
- **Famílias:** responsáveis surdos, cegos, com baixa visão ou com pouca familiaridade com leitura também usam o aplicativo.

### 22.2. Camada 1 — o aplicativo acessível para quem usa

Preferências pessoais, ligadas pelo próprio estudante ou responsável em um painel "Acessibilidade", disponível em todos os perfis:

| Recurso | Para quem | Comportamento no protótipo |
|---|---|---|
| Modo calmo | Autismo, TDAH | Sem animações nem transições, menos itens por tela, destaques suavizados, uma ação principal por vez |
| Rotina visual | Autismo, deficiência intelectual | O dia do estudante em sequência de pictogramas (chegada, aulas, lanche, recreio, saída), montada da grade real da turma |
| Aviso antecipado de mudança | Autismo | Mudanças de rotina (troca de horário, passeio, professor substituto) aparecem com dias de antecedência, com pictograma e texto curto |
| Cartões de comunicação (CAA) | Estudantes que não falam ou falam pouco | Cartões grandes ("quero água", "preciso de pausa", "estou com dor", "banheiro") para mostrar ao adulto, com leitura em voz alta; não enviam mensagem |
| Ouvir em voz alta | Baixa visão, dislexia, quem ainda não lê | Leitura do conteúdo com a voz instalada no próprio computador ou celular, sem internet; se não houver voz em português, a tela diz isso |
| Libras | Estudantes e famílias surdos | Comunicados e atividades com espaço para vídeo em Libras; no protótipo, quadro ilustrativo "Vídeo em Libras produzido por intérprete — ilustrativo" |
| Linguagem simples | Deficiência intelectual, famílias com pouca leitura, surdos (português como segunda língua) | Versão curta e direta de comunicados e atividades, com "Ver texto completo" |
| Texto ampliado e alto contraste | Baixa visão | Texto maior e cores mais fortes, sem cortar nem estourar a tela |
| Leitor de tela | Cegos | Já é requisito (§18); reforçado com rótulos, ordem de leitura e títulos em toda tela |

### 22.3. Camada 2 — a escola organizando a inclusão

| Perfil | O que ganha |
|---|---|
| Secretaria | Visão **agregada** da educação inclusiva na rede: estudantes atendidos pelo AEE (atendimento educacional especializado) por escola e por tipo de apoio, salas de recursos, profissionais de apoio, intérpretes de Libras, transporte adaptado, acessibilidade física de cada escola (rampa, banheiro adaptado, piso tátil, sinalização) e o que falta. Nunca nomes. Escolas em ordem alfabética, sem ranking de inclusão. |
| Gestão escolar | Estudantes com plano de apoio (acesso restrito), **PEI** (Plano Educacional Individualizado) com metas, apoios, adaptações e revisão por bimestre; agenda do AEE no contraturno; profissionais de apoio alocados; participação da família no plano. |
| Professor | **Apoios da turma**: orientações práticas por estudante ("sentar perto da lousa", "avisar antes de mudar de atividade", "enunciado em áudio"), nunca diagnóstico. **Atividade adaptada**: a mesma atividade com uma versão adaptada para um estudante. Avaliação com adaptação indicada (tempo extra, ledor, enunciado em áudio). Registro de evolução nas metas do PEI. |
| Família | Acompanhar o PEI do filho em linguagem simples; **diário casa–escola** nos dois sentidos (como foi a noite, alimentação, como foi o dia na escola); preferências de acessibilidade e de comunicação (Libras, linguagem simples, ouvir). |
| Estudante | Minha rotina (visual), avisos antecipados, cartões de comunicação e a versão adaptada das atividades, com "Ouvir". |

### 22.4. Cuidados inegociáveis

1. **Sem diagnóstico.** O sistema registra **necessidades de apoio e adaptações**, não doenças: nada de CID, laudo ou nome de condição nas telas do produto. Dado de saúde é dado pessoal sensível e dado de criança tem proteção reforçada (LGPD, arts. 11 e 14). A exigência de laudo para o AEE deve ser verificada com a rede.
2. **Acesso restrito.** Orientações e PEI ficam com a equipe autorizada (AEE, coordenação, direção e professores da turma) e com a família do estudante. A Secretaria vê só números agregados.
3. **Nunca expor o estudante.** Nenhuma marcação de "apoio" na chamada, em listas projetáveis da turma, para colegas ou para outras famílias. A versão adaptada de uma atividade só aparece para o próprio estudante e sua família.
4. **Sem promessa clínica.** A Class organiza o apoio pedagógico; não diagnostica, não faz triagem, não usa IA para "detectar" condições e não substitui profissionais de saúde ou terapeutas.
5. **Linguagem respeitosa:** "estudante com deficiência", "estudante autista", "público da educação especial". Nunca "portador", "especial" como rótulo ou "problema".
6. **Honestidade da demonstração.** Vídeos em Libras, pictogramas e vozes são ilustrativos. Pictogramas do protótipo usam o conjunto de ícones já empacotado; um produto real usaria um conjunto validado, com licença compatível com uso comercial (a validar).
7. **Construção conjunta.** Tudo nesta seção fica "a validar" com professores do AEE, famílias, estudantes e a rede antes de qualquer piloto.

### 22.5. Referências a verificar com a rede (não alegar conformidade)

Lei Brasileira de Inclusão (Lei 13.146/2015); Lei 12.764/2012 (pessoa com transtorno do espectro autista); Lei 10.436/2002 e Decreto 5.626/2005 (Libras); Decreto 7.611/2011 (educação especial e AEE); Política Nacional de Educação Especial na Perspectiva da Educação Inclusiva (2008); Lei 14.254/2021 (dislexia, TDAH e outros transtornos de aprendizagem); LGPD (Lei 13.709/2018). O protótipo não alega atender a nenhuma delas; elas orientam a conversa de descoberta.

### 22.6. Personas fictícias da demonstração

- **Estudante 02** (5º ano A, E. M. Horizonte): estudante autista na narrativa da apresentação. No produto aparecem só os apoios: rotina visual, avisos antecipados, modo calmo, cartões de comunicação e atividades adaptadas. Tem PEI vigente com metas de comunicação, autonomia e leitura.
- **Responsável 02**: responsável pela Estudante 02, surdo, prefere Libras e linguagem simples. Mostra comunicados com quadro de Libras e versão simples, e o diário casa–escola.

### 22.7. Fluxo de inclusão que precisa funcionar

Professor publica uma atividade com versão adaptada para a Estudante 02 → a Estudante 02 vê a versão adaptada, com pictogramas e "Ouvir", e os colegas não veem que ela existe → o Responsável 02 vê a atividade em linguagem simples e o comunicado com quadro de Libras → o professor registra evolução em uma meta do PEI → a família vê a evolução → a família envia um registro no diário casa–escola e a escola vê → a Secretaria vê os números agregados mudarem só onde fazem sentido, sem nomes. "Reiniciar demonstração" volta tudo.
