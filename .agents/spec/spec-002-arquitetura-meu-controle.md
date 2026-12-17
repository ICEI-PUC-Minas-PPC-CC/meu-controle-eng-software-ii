# SPEC-002 — Arquitetura do MeuControle

## 1. Objetivo, escopo e estado

Definir a organização técnica que deve preservar as regras da [SPEC-001 — Modelagem do domínio](spec-001-modelagem-dominio.md) e atender ao escopo da [SPEC-000 — Visão geral](spec-000-visao-geral-sistema.md). A arquitetura continua sendo a baseline do produto completo; a [SPEC-003](spec-003-recorte-mvp-sprint-5.md) identifica as partes implementadas na Sprint 5 e as partes ainda planejadas.

O documento estabelece responsabilidades, dependências, comunicação REST, persistência, transações e segurança para o MeuControle. O [domínio do problema](../documentos-dominio/dominio-problema.md) continua sendo a referência para linguagem e objetivos, enquanto esta especificação define como os componentes técnicos cooperam sem absorver regras de negócio indevidas.

## 2. Estilo arquitetural, stack e justificativas

O sistema é organizado como monólito modular em camadas, com interface web responsiva e API REST. A Sprint 5 fixou Node 22, React 19.3.1, Express 5.3.0, TypeScript 7.1.2, PostgreSQL 18 e Vitest 5.1.2. O ambiente local usa Nginx como origem da interface e proxy `/api`; HTTPS, hospedagem, gráficos e provedor de e-mail permanecem decisões da evolução completa.

A escolha permite que um único desenvolvedor implemente e opere o MVP, mantendo regras isoladas de transporte e persistência. Transações locais e restrições relacionais atendem ao cadastro e à recuperação de senha. Microsserviços, filas distribuídas e totais sincronizados por eventos acrescentariam complexidade sem necessidade identificada neste escopo.

| Decisão | Justificativa | Consequência / alternativa adiada |
| --- | --- | --- |
| Monólito modular em camadas | O escopo é restrito, o desenvolvimento é individual e as principais consistências são transacionais. | Reduz implantação e operação; microsserviços só serão reconsiderados mediante necessidade comprovada de escala ou autonomia. |
| API REST separada da interface | Torna os contratos HTTP explícitos e permite que formulários e gráficos evoluam sem acoplar regras ao React. | Mantém frontend e backend distintos; HTML renderizado no servidor permanece alternativa válida, mas não adotada. |
| PostgreSQL | Oferece restrições relacionais, transações e agregações exatas adequadas a proprietário, categorias e despesas. | O esquema e os índices precisam evoluir por migrações; banco por módulo não é necessário nesta etapa. |
| Dependências apontando para portas | Permite testar aplicação e domínio sem Express, SQL ou SMTP. | Adaptadores são conectados em um ponto de composição e não podem ser importados pelo domínio. |
| Projeções calculadas na leitura | Evita divergência entre despesas e totais exibidos. | Dashboard e relatório consultam a mesma fonte; materialização poderá ser avaliada somente após medição. |

## 3. Componentes, camadas e comunicação

```mermaid
flowchart TB
  pessoa[Usuário no navegador] --> ui[Frontend React e TypeScript]
  ui -->|HTTPS / JSON / cookie de sessão| entrada
  subgraph backend[Monólito modular — Node.js e TypeScript]
    entrada[Middleware de sessão e Controllers Express]
    entrada -->|DTO e identidade autenticada| app[Services de aplicação]
    app -->|Invariantes e cálculos| dominio[Domínio: entidades, VOs e ResumoFinanceiro]
    app --> portas[Interfaces: Repository, Hash, Relógio e Email]
    infra[Adaptadores: SQL, hash, relógio e SMTP] -.->|implementam| portas
  end
  infra -->|SQL parametrizado / transações| db[(PostgreSQL)]
  infra -->|SMTP com TLS| email[Provedor de e-mail]
  email -->|Link de redefinição| pessoa
```

As setas contínuas mostram chamadas/dados. A seta pontilhada indica implementação de contratos. O Service chama uma porta cuja implementação é injetada na inicialização. Domínio e aplicação não importam framework HTTP, driver SQL ou biblioteca SMTP.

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

Na Sprint 5, o middleware de sessão é substituído estritamente no ambiente demo por um middleware que injeta um UUID fixo configurado no servidor. Controllers e camadas posteriores continuam recebendo uma identidade não controlada pelo corpo da requisição. Esse adaptador não atende login, logout, expiração, CSRF ou uso multiusuário.

### 3.1 Regras de dependência entre componentes

1. O Frontend envia HTTPS/JSON e recebe DTOs; ele não acessa Repository nem banco.
2. Middleware autentica a sessão e entrega uma identidade confiável ao Controller.
3. Controller valida a forma da requisição, chama exatamente o caso de uso necessário no Service e converte resultados em HTTP.
4. Service coordena entidades, objetos de valor, Repository e serviços externos; regras invariantes permanecem no domínio.
5. Repository é uma interface consumida pelo domínio/aplicação; o adaptador SQL implementa o contrato na infraestrutura.
6. O ponto de composição cria as implementações e as injeta, preservando o sentido das dependências.

## 4. Contratos REST da baseline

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

## 5. Persistência e transações

PostgreSQL persiste as entidades, com e-mail normalizado único, nome de categoria normalizado único por usuário e despesa com valor positivo. Uma chave estrangeira composta entre despesa e categoria inclui usuarioId, impedindo associação entre proprietários distintos.

Cadastro e categorias iniciais compartilham uma transação. Redefinição consome o token, atualiza a senha, revoga sessões e invalida outros tokens pendentes na mesma transação, com bloqueio e consumo condicional para impedir reutilização concorrente. Consultas de total/lista do dashboard usam um snapshot consistente. E-mail é enviado após persistir a solicitação; a falha é registrada sem segredos, invalida a solicitação não entregue e permite nova tentativa.

Índices por usuário/data e usuário/categoria/data apoiam consultas. Agregações e somas são feitas com aritmética exata. Após salvar uma despesa, a interface consulta novamente o resumo; o backend continua sendo a fonte dos totais.

## 6. Autenticação e segurança

Senhas serão protegidas com Argon2id, com custo a definir e medir. Tokens de sessão e recuperação serão opacos e aleatórios, com pelo menos 256 bits, persistidos somente em hash. Sessão expira em 24 h; token de recuperação, em 30 min e após uso. A redefinição invalida os acessos anteriores.

Cookie de sessão terá `HttpOnly`, `Secure`, `SameSite=Lax` e `Path=/`. Requisições mutáveis exigem proteção CSRF e verificação de origem. A API impõe o escopo do proprietário em todas as operações. Recuperação não revela se o e-mail existe. HTTPS é obrigatório no ambiente publicado; as particularidades do ambiente local serão documentadas na implementação.

## 7. Sequência de comunicação: registrar despesa

```mermaid
sequenceDiagram
  actor U as Usuário
  participant F as Frontend
  participant C as Middleware / DespesaController
  participant S as DespesaService
  participant Q as ConsultaFinanceiraService
  participant R as Repositories SQL
  participant D as Domínio
  participant B as PostgreSQL
  U->>F: Informa valor e categoria
  F->>C: POST /api/despesas + cookie
  C->>R: Validar sessão opaca
  R->>B: Buscar hash de token e validade
  B-->>R: Sessão
  R-->>C: Identidade autenticada
  C->>S: registrar(usuarioId, DTO)
  S->>R: Buscar categoria por id e usuarioId
  R->>B: SELECT com escopo do proprietário
  B-->>R: Categoria
  R-->>S: Categoria própria ou ausente
  S->>D: Construir Dinheiro e Despesa válida
  D-->>S: Despesa
  S->>R: Salvar despesa
  R->>B: INSERT com FK de categoria e usuário
  B-->>R: Registro confirmado
  R-->>S: Despesa persistida
  S-->>C: DTO sem dados sensíveis
  C-->>F: 201 Created
  F->>C: GET /api/dashboard
  C->>Q: Consultar dashboard(usuarioId)
  Q->>R: Consultar total e recentes do usuário/mês
  R->>B: Agregação e lista no mesmo snapshot
  B-->>R: Valores
  R-->>Q: Projeções
  Q-->>C: Dashboard
  C-->>F: 200 OK
  F-->>U: Confirmação e resumo atualizado
```

Sessão inválida interrompe o fluxo antes do Service; categoria ausente ou de outra conta retorna 404; dados inválidos retornam 422. Uma falha na persistência não gera confirmação definitiva. Após o 201, o Frontend consulta novamente o dashboard, evitando manter um total paralelo como fonte de verdade.

## 8. Organização do código

```text
frontend/src/
backend/src/domain/
backend/src/application/
backend/src/presentation/http/
backend/src/infrastructure/
backend/src/composition/
backend/migrations/
```

Essas pastas existem na Sprint 5 para o recorte H2.1/H4.1. O frontend consome somente HTTP; domínio e aplicação não importam Express ou PostgreSQL; adaptadores são ligados no ponto de composição.

## 9. Diagramas, rastreabilidade e decisões pendentes

As futuras verificações devem cobrir cálculos exatos, datas, unicidade, isolamento entre contas, consumo concorrente de token e fluxos completos. Desempenho, usabilidade, disponibilidade e capacidade dependem de ambiente e cenários definidos, sem garantias antecipadas.

A [arquitetura da Sprint 3](../../docs/sprint-3/arquitetura.md) contém o detalhamento complementar. Os diagramas incorporados nesta especificação correspondem às fontes Mermaid de [arquitetura](../../docs/diagramas/arquitetura.mmd) e [sequência de registro](../../docs/diagramas/registro-despesa.mmd). Os [diagramas de classes](../../docs/sprint-2/modelagem-classes.md), o [modelo de domínio](../../docs/sprint-3/modelagem-dominio.md) e a [matriz](../../docs/rastreabilidade.md) preservam o encadeamento das decisões. Alterações nesta especificação exigem revisão desses documentos quando afetados.

Permanecem pendentes para o produto completo: biblioteca de gráficos, provedor de e-mail, hospedagem, HTTPS, sessão, parâmetros medidos de hash, CSRF e limites de tentativas. Versões, migrações SQL e consulta do dashboard foram resolvidas para o recorte sem alterar as fronteiras Controller → Service → domínio/Repository.
