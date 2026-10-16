# Sprint 1 — Análise dos requisitos e identificação das classes

## 1. Contexto e base de requisitos

O MeuControle atende pessoas que precisam registrar gastos sem a complexidade de planilhas ou sistemas contábeis. Ana precisa de rapidez e visão do mês; Bruno precisa classificar gastos pessoais e profissionais. O sistema registra despesas manualmente: não gerencia receitas, investimentos, obrigações futuras ou integração bancária.

Esta análise consolida os requisitos levantados anteriormente: visão do produto, personas, prioridades, backlog e cartões CRC. As histórias e os requisitos necessários à continuidade estão registrados neste documento, sem depender dos arquivos da disciplina anterior. Não foi encontrado código de aplicação nesta pasta.

## 2. Histórias revisadas

Os IDs e a intenção do backlog anterior foram preservados; a redação abaixo foi uniformizada. Os comportamentos são uma revisão analítica, a detalhar na Sprint 4.

| ID | História | Comportamento esperado e conceitos |
| --- | --- | --- |
| H1.1 | Como novo usuário, quero criar uma conta para acessar o MeuControle e registrar minhas despesas. | Informar nome, e-mail e senha; validar dados, evitar e-mail duplicado, persistir senha em hash e disponibilizar categorias iniciais. Usuário, Categoria, Autenticação. |
| H1.2 | Como usuário cadastrado, quero entrar com e-mail e senha para acessar minha conta e minhas informações financeiras. | Validar credenciais, abrir sessão, acessar somente dados próprios e encerrar sessão. Usuário, Autenticação, Sessão. |
| H1.3 | Como usuário que esqueceu a senha, quero solicitar redefinição por e-mail para recuperar o acesso. | Solicitar link, receber token temporário, definir nova senha e invalidar o acesso anterior. Usuário, Recuperação de senha, Autenticação, Serviço de e-mail, Sessão. |
| H2.1 | Como Ana, quero registrar rapidamente uma despesa, informando valor e categoria, para manter o controle financeiro sem burocracia. | Validar valor e categoria, sugerir data atual, aceitar descrição opcional, salvar e atualizar o resumo. Despesa, Categoria, Usuário, Dashboard. |
| H3.1 | Como Bruno, quero criar categorias próprias para organizar gastos pessoais e profissionais. | Listar categorias disponíveis, criar uma categoria com nome válido e associá-la à despesa. Categoria, Usuário, Despesa. |
| H4.1 | Como Ana, quero ver o total gasto no mês e minhas últimas despesas para compreender minha situação atual. | Somar despesas do mês atual, listar as recentes e mostrar estado vazio sem erros. Dashboard, Despesa, Categoria. |
| H5.1 | Como Bruno, quero ver um gráfico dos gastos por categoria para entender o destino do dinheiro e identificar economia. | Agregar despesas próprias por categoria, apresentar totais e percentuais e permitir consultar os registros de uma categoria do mês. Relatório, Despesa, Categoria. |

## 3. Revisão de escopo e divergências

| Evidência | Tratamento nesta entrega | Justificativa |
| --- | --- | --- |
| A priorização inicial lista cinco funcionalidades; o backlog também inclui recuperação de senha. | H1.3 integra o MVP modelado. | O backlog mais recente explicita a história; retirar a recuperação quebraria a continuidade. |
| A priorização inicial adia filtros por período; a análise de relatórios também considera seleção de mês e comparação. | Relatório e dashboard usam o mês atual no MVP. Seleção de outros períodos e comparação ficam como evolução. | Preserva a priorização inicial; o objeto Período prepara a evolução sem acrescentar interface de filtro agora. |
| A análise de Despesa inclui edição e exclusão, adiadas na priorização inicial. | Capacidade identificada, fora dos métodos operacionais do MVP. | Cartões CRC abrangem a visão do produto, não determinam sozinhos a prioridade. |
| A priorização inicial apresenta metas de orçamento como evolução. | MetaOrcamento é um conceito futuro, sem entidade implementável no modelo atual. | Evita incluir uma regra sem história no backlog atual. |
| CRC de Categoria menciona “tipo”; backlog pede categorias próprias. | O nome permite “Pessoal” e “Trabalho”; não há atributo obrigatório de tipo. | Não há história ou regra que defina uma taxonomia de tipos. |
| Requisitos de registro variam entre valor/categoria e valor/descrição/categoria. | Valor e categoria obrigatórios; descrição opcional; data sugerida pelo sistema. | Mantém o registro rápido de H2.1; limites detalhados são decisões desta etapa. |

Essas resoluções são a baseline proposta para continuidade. Se o autor mudar o escopo, deverá atualizar as decisões, os diagramas e a matriz antes de especificar ou programar as funcionalidades afetadas.

## 4. Classes e responsabilidades iniciais

| Classe ou conceito candidato | Responsabilidade inicial | Colaboradores | Histórias |
| --- | --- | --- | --- |
| Usuario | Manter identidade, nome, e-mail e credencial protegida. | AutenticacaoService, Categoria, Despesa | H1.1, H1.2, H1.3 |
| AutenticacaoService (CRC “Autenticação”) | Coordenar cadastro, validação de credenciais e redefinição de senha. | Usuario, Sessao, RecuperacaoSenha, ServicoEmail | H1.1, H1.2, H1.3 |
| Sessao (estado do CRC “SistemaDeSessão”) | Representar acesso autenticado, validade e revogação. | Usuario, AutenticacaoService | H1.2, H1.3 |
| RecuperacaoSenha | Representar a solicitação temporária e seu uso único. | Usuario, AutenticacaoService, ServicoEmail | H1.3 |
| ServicoEmail | Enviar o link de redefinição e sinalizar falha de entrega ao componente responsável. | AutenticacaoService | H1.3 |
| Categoria | Identificar uma classificação disponível ao usuário. | Usuario, Despesa | H1.1, H2.1, H3.1 |
| Despesa | Manter valor, data, descrição e categoria de um gasto válido. | Usuario, Categoria | H2.1, H4.1, H5.1 |
| Dashboard | Representar o resumo mensal e a lista recente. | Despesa, Categoria | H4.1 |
| RelatorioPorCategoria | Representar o total e a participação de cada categoria no período. | Despesa, Categoria | H5.1 |
| Dinheiro | Expressar valores exatos em reais e suas operações. | Despesa, Dashboard, RelatorioPorCategoria | H2.1, H4.1, H5.1 |
| Periodo | Definir limites coerentes de datas para consultas. | Dashboard, RelatorioPorCategoria | H4.1, H5.1 |

RecuperacaoSenha, Dinheiro e Periodo explicitam conceitos implícitos nos CRC. Dashboard e RelatorioPorCategoria são candidatos de análise, não necessariamente entidades persistidas. Controller e Repository surgem na arquitetura da Sprint 3, pois representam papéis técnicos.

## 5. Requisitos não funcionais herdados

| ID local | Requisito consolidado | Consequência para as etapas seguintes |
| --- | --- | --- |
| RNF01 | Registrar despesa em menos de 2 s; carregar dashboard em menos de 3 s. | Consultas por usuário/data e agregação no banco; medir em cenário definido na Sprint 4. |
| RNF02 | Primeiro registro por novo usuário em menos de 60 s, sem tutorial. | Formulário curto, categorias iniciais e data sugerida; validar em tarefa de usabilidade. |
| RNF03 | Senhas em hash e comunicação HTTPS. | Adaptador de hash, sessão segura e TLS no ambiente publicado. |
| RNF04 | Disponibilidade de 99%, exceto manutenção. | Monitorar ambiente e definir janela de medição antes de alegar atendimento. |
| RNF05 | Chrome, Firefox e Safari recentes. | Interface web responsiva e verificação nesses navegadores na entrega funcional. |
| RNF06 | Possibilitar crescimento para 10.000 usuários ativos. | Persistência relacional e backend sem estado local indispensável; validar carga futuramente. |

Os IDs RNF01–RNF06 foram atribuídos nesta entrega para rastreabilidade dos requisitos consolidados. Nenhuma meta de qualidade foi medida ainda.

## 6. Encaminhamento

A [Sprint 2](../sprint-2/modelagem-classes.md) formaliza atributos, operações e relacionamentos desses conceitos. A [Sprint 3](../sprint-3/modelagem-dominio.md) revê as fronteiras e define as invariantes que a aplicação deve preservar.
