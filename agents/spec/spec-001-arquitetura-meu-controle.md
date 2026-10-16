# SPEC-001 — Arquitetura do MeuControle

## Objetivo e estado

Definir a organização técnica que deve preservar as regras do [domínio](../documentos-dominio/dominio-problema.md) e atender ao escopo da [SPEC-000](spec-000-visao-geral-sistema.md). Esta é uma arquitetura proposta; não descreve uma aplicação já implementada ou implantada.

## Estilo e stack

O sistema será um monólito modular em camadas, com interface web responsiva e API REST. A stack proposta é React/TypeScript no frontend, Node.js/TypeScript com Express no backend e PostgreSQL como banco relacional. Frontend e API serão publicados sob a mesma origem HTTPS. Versões, bibliotecas de persistência/gráficos, hospedagem e provedor de e-mail ainda serão fixados.

A escolha permite que um único desenvolvedor implemente e opere o MVP, mantendo regras isoladas de transporte e persistência. Transações locais e restrições relacionais atendem ao cadastro e à recuperação de senha. Microsserviços, filas distribuídas e totais sincronizados por eventos acrescentariam complexidade sem necessidade identificada neste escopo.

## Componentes e comunicação

```mermaid
flowchart TB
  U[Usuário no navegador] --> F[Frontend React / TypeScript]
  F -->|HTTPS / JSON / cookie| C[Middleware e Controllers]
  subgraph B[Backend modular]
    C --> A[Services de aplicação]
    A --> D[Domínio: entidades e objetos de valor]
    A --> P[Portas: repositórios e serviços externos]
    I[Adaptadores de infraestrutura] -.->|implementam| P
  end
  I -->|SQL parametrizado| DB[(PostgreSQL)]
  I -->|SMTP com TLS| E[Provedor de e-mail]
```

As setas contínuas mostram chamadas/dados. A seta pontilhada indica implementação de contratos. O service chama uma porta cuja implementação é injetada na inicialização. Domínio e aplicação não importam framework HTTP, driver SQL ou biblioteca SMTP.

| Camada / componente | Responsabilidade |
| --- | --- |
| Frontend | Formulários, navegação, estados de tela e gráficos; consumo de API. |
| Middleware | Validar sessão, estabelecer identidade e aplicar controles de origem/CSRF. |
| Controller | Interpretar requisição, validar tipos/DTOs, chamar caso de uso e traduzir resultado para HTTP. |
| AutenticacaoService | Cadastro, sessão, logout e recuperação de senha. |
| CategoriaService | Listar e criar categorias do proprietário autenticado. |
| DespesaService | Validar categoria própria e coordenar registro da despesa. |
| ConsultaFinanceiraService | Construir dashboard e relatório para o mês atual. |
| Domínio | Usuario, Categoria, Despesa, Sessao, RecuperacaoSenha, Dinheiro, Periodo e ResumoFinanceiro. |
| Repositories | Contratos de carga, persistência e consultas com escopo do proprietário. |
| Infraestrutura | SQL, migrações, hash, tokens, relógio e envio de e-mail. |

Identidade/Acesso, Categorias, Despesas e Consultas Financeiras são módulos internos do mesmo contexto delimitado. As raízes de agregado referenciam outras raízes por ID. Dashboard e relatório são projeções de leitura; não possuem tabelas de totais independentes. Entidades não desenham gráficos nem acessam banco diretamente.

## Contratos REST da baseline

| Método / rota | Finalidade | História |
| --- | --- | --- |
| POST /api/auth/cadastro | Criar conta e categorias iniciais, sem login automático. | H1.1 |
| POST /api/auth/login | Validar credenciais e definir cookie de sessão. | H1.2 |
| DELETE /api/auth/sessao | Revogar sessão e remover cookie. | H1.2 |
| POST /api/auth/recuperacao | Solicitar link com resposta pública genérica. | H1.3 |
| POST /api/auth/redefinicao | Consumir token e definir nova senha. | H1.3 |
| GET /api/categorias | Listar categorias próprias. | H2.1, H3.1 |
| POST /api/categorias | Criar categoria personalizada. | H3.1 |
| POST /api/despesas | Registrar gasto válido. | H2.1 |
| GET /api/despesas/:id | Consultar despesa própria. | H2.1 |
| GET /api/despesas?categoriaId=UUID | Consultar detalhes paginados da categoria no mês atual. | H5.1 |
| GET /api/dashboard | Obter total e dez registros recentes do mês. | H4.1 |
| GET /api/relatorios/categorias | Obter distribuição de gastos por categoria no mês. | H5.1 |

usuarioId é obtido da sessão, nunca confiado ao corpo da requisição. Datas civis usam `YYYY-MM-DD`; instantes de segurança são UTC. Valores monetários são strings decimais em JSON e centavos inteiros na persistência. HTTP 201 indica criação; 200, consulta/login; 204, operação sem corpo; 202, solicitação de recuperação recebida, sem garantia de entrega do e-mail.

Erros seguem 400 para formato/tipo inválido, 422 para validações, 401 para autenticação, 404 para recurso inexistente ou de outro proprietário, 409 para duplicidade e 429 para excesso de tentativas. Respostas não expõem hash, token interno ou stack trace. Formatos completos, paginação e exemplos por rota serão detalhados nas especificações funcionais.

## Persistência e transações

PostgreSQL persiste as entidades, com e-mail normalizado único, nome de categoria normalizado único por usuário e despesa com valor positivo. Uma chave estrangeira composta entre despesa e categoria inclui usuarioId, impedindo associação entre proprietários distintos.

Cadastro e categorias iniciais compartilham uma transação. Redefinição consome o token, atualiza a senha, revoga sessões e invalida outros tokens pendentes na mesma transação, com bloqueio e consumo condicional para impedir reutilização concorrente. Consultas de total/lista do dashboard usam um snapshot consistente. E-mail é enviado após persistir a solicitação; a falha é registrada sem segredos, invalida a solicitação não entregue e permite nova tentativa.

Índices por usuário/data e usuário/categoria/data apoiam consultas. Agregações e somas são feitas com aritmética exata. Após salvar uma despesa, a interface consulta novamente o resumo; o backend continua sendo a fonte dos totais.

## Autenticação e segurança

Senhas serão protegidas com Argon2id, com custo a definir e medir. Tokens de sessão e recuperação serão opacos e aleatórios, com pelo menos 256 bits, persistidos somente em hash. Sessão expira em 24 h; token de recuperação, em 30 min e após uso. A redefinição invalida os acessos anteriores.

Cookie de sessão terá `HttpOnly`, `Secure`, `SameSite=Lax` e `Path=/`. Requisições mutáveis exigem proteção CSRF e verificação de origem. A API impõe o escopo do proprietário em todas as operações. Recuperação não revela se o e-mail existe. HTTPS é obrigatório no ambiente publicado; as particularidades do ambiente local serão documentadas na implementação.

## Organização proposta do código

```text
frontend/src/
backend/src/domain/
backend/src/application/
backend/src/presentation/http/
backend/src/infrastructure/
backend/src/composition/
backend/migrations/
```

Essas pastas descrevem a organização futura do código e não fazem parte da criação exigida nesta atividade. A estrutura entregue agora está em `.agents/documentos-dominio`, `.agents/spec`, `.agents/skill` e `.agents/guardrails`.

## Verificação e decisões pendentes

As futuras verificações devem cobrir cálculos exatos, datas, unicidade, isolamento entre contas, consumo concorrente de token e fluxos completos. Desempenho, usabilidade, disponibilidade e capacidade dependem de ambiente e cenários definidos, sem garantias antecipadas.

A [arquitetura da Sprint 3](../../docs/sprint-3/arquitetura.md) contém o detalhamento complementar e a sequência de registro. Os [diagramas de classes](../../docs/sprint-2/modelagem-classes.md), o [modelo de domínio](../../docs/sprint-3/modelagem-dominio.md) e a [matriz](../../docs/rastreabilidade.md) preservam o encadeamento das decisões. Alterações nesta especificação exigem revisão desses documentos quando afetados.
