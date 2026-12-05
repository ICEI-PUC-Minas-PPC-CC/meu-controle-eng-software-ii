# Domínio do problema — MeuControle

## Identificação e contexto

O MeuControle é um projeto individual de Lucas Sampaio, do curso de Ciência da Computação da PUC Minas, na disciplina de Engenharia de Software II. Seu domínio é o controle de despesas pessoais registradas manualmente. O sistema proposto é uma aplicação web minimalista para registrar gastos e visualizar sua distribuição por categoria.

## História e caracterização do problema

O projeto parte da dificuldade cotidiana de anotar e acompanhar pequenos gastos. Compras de café, lanches e transporte parecem pouco relevantes isoladamente, mas, acumuladas, dificultam compreender o destino do dinheiro ao final do mês. O registro adiado favorece esquecimentos e um histórico incompleto.

Planilhas exigem manutenção e organização, enquanto ferramentas com muitas funções podem dificultar o uso por quem deseja apenas registrar despesas e visualizar totais. Pessoas com renda variável também precisam distinguir despesas pessoais das profissionais sem adotar um sistema contábil completo.

Esse contexto foi levantado na análise inicial do projeto e consolidado nas histórias H1.1 a H5.1. Ele representa a hipótese de problema que o MVP pretende atender, sem pressupor pesquisa quantitativa ou validação de mercado já realizada. A continuidade em Engenharia de Software II transforma os requisitos em modelo de domínio, arquitetura, especificações e, posteriormente, implementação verificável.

## Pessoas envolvidas e necessidades

- **Ana Carolina**, 25 anos, analista de marketing: precisa anotar gastos pequenos logo após a compra e identificar rapidamente onde mais gasta. Sente dificuldade com planilhas e aplicativos carregados de funções.
- **Bruno Mendes**, 32 anos, designer freelancer: possui renda variável e precisa classificar gastos como pessoais ou de trabalho. Deseja visualizar totais por categoria sem a complexidade de contabilidade profissional.
- **Usuário cadastrado**: é proprietário dos próprios registros e deve conseguir acessar e recuperar sua conta com segurança.
- **Autor do projeto**: Lucas Sampaio é responsável pela análise, especificação, desenvolvimento e manutenção desta entrega individual.

Ana e Bruno são personas de análise, não membros da equipe nem contas reais. A classificação por categorias ajuda a organizar os gastos de Bruno; o MVP não calcula lucro, imposto ou saldo disponível, pois não registra receitas.

## Objetivo geral

Permitir que uma pessoa registre despesas com poucos campos e compreenda o total e a distribuição dos seus gastos no mês atual, em ambiente individual e seguro.

## Objetivos específicos

1. Disponibilizar cadastro, login, logout e recuperação de acesso por e-mail.
2. Registrar despesas com valor e categoria obrigatórios, data sugerida e descrição opcional.
3. Oferecer categorias iniciais e permitir categorias personalizadas.
4. Apresentar total mensal e despesas recentes no dashboard.
5. Apresentar gráfico e totais por categoria, com acesso aos registros correspondentes.
6. Preservar consistência entre histórias, regras, modelos, especificações e implementação.

## Linguagem e conceitos do negócio

| Conceito | Significado |
| --- | --- |
| Usuário | Pessoa com conta no sistema, proprietária dos seus dados. |
| Despesa | Registro de gasto realizado, com data, quantia, categoria e descrição opcional. |
| Categoria | Classificação da despesa, pertencente a um único usuário. |
| Dinheiro | Quantia em reais com precisão exata de centavos. |
| Período | Intervalo de datas com início inclusivo e fim exclusivo. |
| Dashboard | Resumo do mês atual com total e dez despesas mais recentes desse mês. |
| Relatório por categoria | Distribuição dos gastos do mês entre as categorias. |
| Sessão | Autorização temporária de acesso após validar as credenciais. |
| Recuperação de senha | Solicitação temporária de uso único para definir nova credencial. |

O [glossário](../../GLOSSARY.md) complementa esta linguagem. Categorias como Pessoal e Trabalho são nomes definidos pelo usuário, não tipos de conta ou subtipos de despesa.

## Limites do domínio e escopo do MVP

O contexto delimitado é **Controle de Despesas Pessoais**. Categorias, registro e consulta financeira formam o núcleo da solução; identidade e recuperação de acesso são apoio. Não há compartilhamento de dados entre usuários nem perfil de administrador previsto no backlog.

O MVP inclui as sete histórias H1.1, H1.2, H1.3, H2.1, H3.1, H4.1 e H5.1. Edição/exclusão de despesas, filtros livres, comparação de meses e metas de orçamento são evoluções posteriores. Receitas, saldo bancário, contas a pagar/receber, integração bancária, anexos de comprovantes, investimentos, relatórios fiscais e aplicativo mobile nativo não fazem parte desta baseline. O navegador do celular pode acessar a interface responsiva.

O relatório e o dashboard consideram somente o mês atual; cadastrar uma despesa passada não significa que ela aparecerá na consulta mensal atual. A data continua preservada para futuras consultas históricas.

## Regras de negócio

As regras RN01 a RN13 preservam os identificadores da modelagem da Sprint 3. “Herdada” indica uma necessidade já levantada e consolidada na Sprint 1; “decisão” indica refinamento proposto na modelagem atual, sem alegar aprovação anterior. As durações, limites e demais refinamentos devem orientar as próximas especificações ou ser alterados de forma rastreável.

| ID | Regra | Origem / histórias | Onde garantir |
| --- | --- | --- | --- |
| RN01 | Cadastro exige nome, e-mail e senha. E-mail é único após remoção de espaços externos e conversão para minúsculas. | Campos herdados dos requisitos de cadastro; unicidade/normalização são decisão. H1.1. | Cadastro, UsuarioRepository e índice único. |
| RN02 | Cada usuário acessa somente suas próprias categorias, despesas e consultas. usuarioId vem da sessão validada, nunca do corpo enviado pelo cliente. | Histórico individual no PBB; mecanismo é decisão. Todas. | Middleware, services e filtros obrigatórios dos repositories. |
| RN03 | Despesa exige valor maior que zero, em BRL e com até duas casas decimais. Não arredondar silenciosamente entrada com precisão excedente. Totais usam aritmética exata. | Valor herdado; precisão e limites são decisão. H2.1, H4.1, H5.1. | Dinheiro, Despesa e restrição no banco. |
| RN04 | Cada despesa tem uma categoria existente e do mesmo proprietário. Não se aceita categoria de outra conta, mesmo conhecendo seu UUID. | Associação herdada; garantia de proprietário é decisão. H2.1, H3.1. | DespesaService e chave estrangeira composta. |
| RN05 | Data é uma data civil válida, sugerida como hoje e não futura; descrição é opcional, com até 255 caracteres. Datas passadas são permitidas. | Campos herdados do CRC; obrigatoriedade e limites são decisão. H2.1. | Despesa e relógio fornecido ao caso de uso. |
| RN06 | Categoria tem nome de 1 a 60 caracteres após trim. Nome normalizado, por trim e minúsculas, é único por usuário. Acentos são preservados. | Categorias personalizadas herdadas; limites e duplicidade são decisão. H3.1. | Categoria, CategoriaService e índice único composto. |
| RN07 | Cadastro cria Alimentação, Transporte e Lazer como categorias padrão pertencentes ao usuário. Não há catálogo global mutável compartilhado. | Sugestões da análise de categorização; lista e cópias são decisão. H1.1, H2.1. | Transação de cadastro. |
| RN08 | Dashboard considera despesas do mês civil atual, somando valores e listando as dez mais recentes desse mês, por data decrescente e id como desempate determinístico. | Total mensal e recentes herdados; quantidade e recorte são decisão. H4.1. | ConsultaFinanceiraService e consultas por período. |
| RN09 | Relatório agrupa despesas por categoria no mesmo mês atual. Total do relatório é igual à soma dos grupos e ao total do dashboard. Percentual é total da categoria / total do mês × 100. | Agrupamento herdado; recorte e fórmula são decisão. H5.1. | Consulta financeira e ResumoFinanceiro. |
| RN10 | Sem despesas, total é zero e listas são vazias. Percentuais não dividem por zero; arredondamento de exibição para duas casas pode produzir soma de 99,99% ou 100,01%. | Decisão. H4.1, H5.1. | ResumoFinanceiro e frontend. |
| RN11 | Sessão exige credenciais corretas, expira em 24 h, pode ser revogada no logout e deixa de valer após redefinição da senha. | Login/validade herdados; duração e revogação são decisão. H1.2, H1.3. | AutenticacaoService, Sessao e middleware. |
| RN12 | Recuperação usa token aleatório de uso único, válido por 30 min. Redefinir consome o token, altera senha e revoga sessões e demais tokens pendentes do usuário na mesma transação. | Recuperação por token herdada; limites/atomicidade são decisão. H1.3. | RecuperacaoSenha e AutenticacaoService, com bloqueio/atualização condicional. |
| RN13 | O mês atual e a validação de “hoje” usam America/Sao_Paulo. Período mensal vai do primeiro dia até o primeiro dia do mês seguinte, exclusivo. Instantes de segurança ficam em UTC. | Decisão para eliminar ambiguidade de datas. H2.1, H4.1, H5.1. | Relógio e Periodo. |

Nome de usuário terá de 1 a 100 caracteres após trim; e-mail deve ter formato válido e até 254 caracteres. A baseline de credencial exige de 12 a 128 caracteres, aceita espaços e não impõe regras artificiais de composição. São decisões de validação a especificar na Sprint 4, não novos campos na jornada de registro da despesa.

## Modelo de domínio e consistência

Usuario, Categoria e Despesa são entidades e raízes de agregados independentes, referenciadas por ID. Sessao e RecuperacaoSenha são agregados de apoio. Dinheiro e Periodo são objetos de valor imutáveis. ResumoFinanceiro é o serviço de domínio puro que totaliza valores e calcula participações.

Dashboard e RelatorioPorCategoria são modelos de leitura calculados a partir dos registros. Não constituem tabelas de totais mantidas em paralelo às despesas. O cadastro e suas categorias iniciais são confirmados juntos. A redefinição de senha consome o token e invalida acessos anteriores de forma atômica. Uma despesa nunca pode referenciar uma categoria de outro proprietário.

Veja o [modelo e diagrama do domínio](../../docs/sprint-3/modelagem-dominio.md) para as fronteiras, relacionamentos e contratos de repositórios. HTTP, SQL, gráficos e envio de e-mail são responsabilidades técnicas externas às entidades do negócio.

## Comportamentos exemplificados

| Situação | Resultado esperado |
| --- | --- |
| Ana registra R$ 12,50 em Alimentação e R$ 7,50 em Transporte no mês. | Total de R$ 20,00; participações de 62,50% e 37,50%. |
| Bruno tenta usar categoria de outra conta. | Registro recusado, sem expor os dados da outra pessoa. |
| Uma pessoa cadastra gasto de valor zero, negativo ou com três casas decimais. | Registro recusado sem alterar totais. |
| Uma conta ainda não tem despesas. | Dashboard e relatório mostram zero e listas vazias. |
| Há gasto no último dia de setembro e o mês atual é outubro. | O gasto não compõe o total de outubro. |
| O mesmo token de recuperação é enviado simultaneamente duas vezes. | Apenas uma operação consegue redefinir a senha. |

## Limitações, premissas e informações pendentes

A solução depende do registro manual: totais expressam apenas as despesas informadas. O MVP usa BRL e America/Sao_Paulo, sem múltiplas moedas ou fuso configurável. A autenticação utiliza e-mail e senha; login social não faz parte desta entrega. Recuperação depende de entrega por provedor de e-mail.

As metas de qualidade incluem registro em menos de 2 s, dashboard em menos de 3 s, primeiro registro em menos de 60 s sem tutorial, HTTPS e hash de senha, disponibilidade de 99% fora de manutenção e compatibilidade com Chrome, Firefox e Safari. Crescimento para 10.000 usuários ativos é uma necessidade futura de capacidade. Nenhuma dessas metas foi medida; cenários e infraestrutura de avaliação devem ser definidos antes dos testes.

Ainda precisam ser definidos detalhes dos contratos de cada funcionalidade, versões de dependências, protótipos, provedor de e-mail, hospedagem, política de tentativas, backup e cenários de carga. A atividade atual entrega organização e documentação, não uma aplicação implementada.

## Relação com as especificações

A [visão geral](../spec/spec-000-visao-geral-sistema.md) delimita funcionalidades e critérios de continuidade. A [especificação de arquitetura](../spec/spec-002-arquitetura-meu-controle.md) define componentes, dependências e comunicação. Mudanças de regra devem manter esses documentos e a [matriz de rastreabilidade](../../docs/rastreabilidade.md) coerentes antes de orientar o código.
