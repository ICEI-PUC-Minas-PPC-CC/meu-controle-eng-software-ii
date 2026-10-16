# Sprint 3 — Arquitetura e comunicação

## 1. Escolha e motivação

Propõe-se um **monólito modular em camadas**, exposto por API REST e consumido por uma interface web responsiva. A escolha é adequada ao escopo restrito, ao desenvolvimento individual e às transações locais de cadastro e recuperação de acesso. Um único backend reduz implantação e operação, enquanto módulos e interfaces permitem testar regras sem banco ou navegador.

A stack proposta é React com TypeScript no frontend, Node.js com TypeScript e Express na API e PostgreSQL na persistência. Ela é uma decisão desta entrega, não uma tecnologia previamente definida nos requisitos nem evidência de implementação. Versões, biblioteca SQL/migrações, biblioteca de gráficos, provedor de e-mail e hospedagem serão fixados na Sprint 4. Não se pressupõe serviço pago.

PostgreSQL foi escolhido pelas restrições relacionais, transações e agregações necessárias. Rejeita-se, neste momento, a complexidade de microsserviços, banco por módulo e sincronização de totais por eventos. Uma aplicação única com HTML no servidor também seria viável; separar interface e API facilita os gráficos e torna os contratos REST explícitos para a disciplina, ao custo de manter dois projetos de interface/API.

## 2. Diagrama de arquitetura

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

Setas contínuas representam chamadas/dados; a seta pontilhada representa implementação de interface, não tráfego de rede. O service chama uma porta e o adaptador injetado a executa. Domínio e aplicação não importam Express, React, SQL ou SMTP. Interfaces de repositórios de agregados ficam no domínio; portas de projeções, hash, relógio e e-mail ficam na aplicação. A infraestrutura implementa os contratos; o ponto de composição liga as implementações na inicialização.

## 3. Responsabilidades

| Componente | Responsabilidade | Colaboradores |
| --- | --- | --- |
| Frontend | Formulários, validação de experiência, navegação, gráfico e estados vazio/carregando/erro. | API por HTTPS/JSON; nunca acessa banco diretamente. |
| Middleware de sessão | Ler cookie, calcular hash do token, verificar validade/revogação e fornecer identidade confiável. | SessaoRepository e relógio. |
| Controller | Interpretar HTTP/DTO, validar forma e tipos, chamar caso de uso e traduzir resultado/erro. | Services; sem SQL ou cálculo financeiro. |
| AutenticacaoService | Cadastro com padrões, login/logout, solicitação e consumo de recuperação. | Repositories, hash, gerador de token, relógio e e-mail. |
| CategoriaService | Criar/listar categorias próprias e tratar conflitos. | Categoria e CategoriaRepository. |
| DespesaService | Registrar despesa, obter proprietário autenticado e verificar categoria própria. | CategoriaRepository, Despesa, Dinheiro e DespesaRepository. |
| ConsultaFinanceiraService | Montar dashboard, relatório e detalhes por categoria para o mês atual. | Periodo, ConsultaFinanceiraRepository e ResumoFinanceiro. |
| Domínio | Invariantes de entidades, objetos de valor e cálculos puros. | Sem dependências de infraestrutura. |
| Repository SQL | Consultas com escopo do usuário, mapeamento dos dados e persistência. | PostgreSQL e transações; SQL parametrizado. |
| Adaptadores de hash/token/e-mail/relógio | Proteger credenciais, gerar tokens, entregar links e fornecer tempo controlável. | Bibliotecas/provedor selecionados na Sprint 4. |

## 4. Comunicação REST proposta

Prefixo `/api`; solicitações e respostas em JSON, exceto respostas sem corpo. A API deriva usuarioId da sessão. Corpo de cadastro tem nome, e-mail e senha; despesa recebe valor como string decimal, categoriaId, data opcional e descrição opcional. Se data for omitida, o service aplica hoje. JSON nunca contém senhaHash, tokenHash ou identificadores de outro usuário.

| Método e rota | Acesso | Caso de uso / resposta principal | História |
| --- | --- | --- | --- |
| POST /api/auth/cadastro | Público | Criar conta e categorias; 201. Não inicia sessão automaticamente. | H1.1 |
| POST /api/auth/login | Público | Validar credenciais, criar sessão e definir cookie; 200. | H1.2 |
| DELETE /api/auth/sessao | Autenticado | Revogar sessão e remover cookie; 204. | H1.2 |
| POST /api/auth/recuperacao | Público | Registrar solicitação e tentar enviar e-mail; 202 com mensagem genérica. | H1.3 |
| POST /api/auth/redefinicao | Público, token válido no corpo | Alterar senha e consumir token; 204; usuário retorna ao login. | H1.3 |
| GET /api/categorias | Autenticado | Listar categorias do usuário; 200. | H2.1, H3.1 |
| POST /api/categorias | Autenticado | Criar categoria personalizada; 201. | H3.1 |
| POST /api/despesas | Autenticado | Registrar despesa; 201 com Location do recurso consultável. | H2.1 |
| GET /api/despesas/:id | Autenticado | Consultar despesa própria; 200 ou 404. | Suporte ao recurso criado em H2.1 |
| GET /api/despesas?categoriaId=UUID | Autenticado | Listar detalhes da categoria no mês atual, paginados; 200. | Detalhamento do PBB, H5.1 |
| GET /api/dashboard | Autenticado | Período, total mensal e dez despesas recentes; 200. | H4.1 |
| GET /api/relatorios/categorias | Autenticado | Período, total e itens por categoria; 200. | H5.1 |

A lista de detalhes aceita paginação técnica (limite padrão 20, máximo 100 e cursor opaco); o contrato de ordenação/cursor será fechado na Sprint 4. A interface não oferece filtros livres de data nem comparação entre meses no MVP. Todos os cálculos de período são feitos pelo backend.

Valores monetários nas respostas são strings decimais, por exemplo `"12.50"`, acompanhados da moeda BRL; o banco e o domínio usam centavos exatos. IDs são UUIDs, datas civis usam `YYYY-MM-DD` e instantes usam ISO 8601 em UTC. O gráfico usa o total por categoria; percentuais arredondados servem apenas à exibição.

Convenções de erro: 400 para JSON/tipos malformados, 422 para dados que violam validações, 401 para sessão ausente/inválida ou login incorreto, 404 para recurso ausente ou de outro proprietário, 409 para e-mail/nome de categoria duplicado e 429 para limite de tentativas. Token de redefinição inválido/expirado/usado produz o mesmo erro 422. Respostas usam `{ "erro": { "codigo": "...", "mensagem": "..." } }`, sem stack trace. Regras e erros serão detalhados por rota na Sprint 4.

## 5. Sequência de registro e atualização do painel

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

A sequência mostra o caminho de sucesso, com o registro em DespesaService e a leitura em ConsultaFinanceiraService. Sessão inválida interrompe antes do caso de uso; categoria ausente/de outra conta retorna 404; dados inválidos retornam 422. Falha no INSERT não produz confirmação nem atualização otimista definitiva do gráfico. Cada rota protegida, incluindo a consulta posterior, passa pelo middleware de sessão; a repetição dessa validação foi omitida do diagrama.

Após 201, o frontend consulta novamente o dashboard e, se o relatório estiver aberto, a distribuição por categoria. O total não é incrementado manualmente como fonte de verdade. Não há necessidade de WebSocket para esse fluxo.

## 6. Segurança e fronteiras transacionais

Senhas serão protegidas com hash adaptativo Argon2id e salt gerenciado pela biblioteca. Parâmetros de custo e controles de tentativas serão definidos e medidos na Sprint 4. Tokens de sessão e recuperação serão opacos e aleatórios, com pelo menos 256 bits; somente seus hashes serão persistidos. Não se trata de JWT com dados financeiros.

Frontend e API serão publicados na mesma origem HTTPS. A sessão usa cookie `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, sem acesso por JavaScript. Requisições mutáveis exigem verificação de origem e proteção CSRF; login/cadastro também devem observar origem. Configuração de desenvolvimento local terá exceção explícita apenas para HTTPS/cookie Secure, sem alterar a política publicada. Logout revoga a sessão no servidor.

Recuperação responde genericamente para e-mail existente ou inexistente, sem retornar token pela API. O link aponta ao frontend e não deve ser registrado em logs; a tela troca o token no POST e remove-o da URL. O envio ocorre após confirmar a solicitação no banco. Falha de SMTP é registrada sem senha/token, invalida a solicitação não entregue e permite nova tentativa, mantendo a resposta pública genérica. A interface informa que o envio pode levar tempo e permite solicitar novamente; entrega de e-mail não é garantida apenas pelo 202. Uma fila durável poderá ser considerada se a confiabilidade de envio exigir, sem adicioná-la ao MVP agora.

Consumo de token, alteração de hash, invalidação dos demais tokens e revogação das sessões devem compartilhar a mesma transação. A ordem de bloqueio por usuário e consumo condicional do token impedem corridas entre duas redefinições. Cadastro/criação das categorias padrão compartilham outra transação. Regras de proprietário possuem defesa tanto nos services quanto nas restrições relacionais.

## 7. Organização proposta para implementação

```text
frontend/src/            páginas, componentes, cliente HTTP e gráficos
backend/src/
  domain/               entidades, VOs, cálculos e contratos de agregados
  application/          casos de uso, DTOs, portas de consultas e serviços externos
  presentation/http/    controllers, rotas e middleware
  infrastructure/       SQL, hash, tokens, relógio e SMTP
  composition/          configuração e injeção de dependências
backend/migrations/     estrutura, índices e restrições do banco
```

Esta árvore é uma proposta, não uma lista de pastas já implementadas. Os módulos de negócio devem permanecer identificáveis dentro dessas camadas, sem importações cruzadas de adaptadores pelo domínio.

## 8. Qualidade e verificação futura

Para RNF01, usar índices em Despesa `(usuarioId, data, id)` e `(usuarioId, categoriaId, data)`, agregação SQL e lista paginada. O tamanho do conjunto de dados, hardware, concorrência e métrica de latência devem ser fixados na Sprint 4 antes das medições; não se promete desempenho sem ensaio.

RNF02 orienta formulário curto e categorias iniciais; RNF03 orienta os controles acima. RNF04 requer monitoramento e backup com restauração verificada; a janela de medição da disponibilidade será definida antes da implantação. RNF05 requer validação de navegação/formulário/gráficos nos navegadores acordados. RNF06 não justifica microsserviços por si só: carga e infraestrutura precisam de ensaios para confirmar capacidade.

A futura verificação deve combinar cenários puros de dinheiro/período, integração com banco para propriedade/concorrência e fluxos completos de cadastro, login, registro, recuperação e consultas. A [matriz de rastreabilidade](../rastreabilidade.md) liga esses checks às histórias e regras. Nenhum desses testes de aplicação foi executado nesta entrega documental.
