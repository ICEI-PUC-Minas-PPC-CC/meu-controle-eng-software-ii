# Sprint 5 — Design da fatia principal do MVP

## Intenção

Entregar uma versão executável do MeuControle que permita demonstrar o núcleo de valor do produto: selecionar uma categoria, registrar uma despesa manual e visualizar imediatamente o total e os registros recentes do mês atual.

A implementação deve provar um fluxo completo de entrada, processamento, persistência e saída, mantendo a separação Controller → Service → domínio/Repository definida na Sprint 3. O recorte é deliberadamente menor que o sistema completo.

## Objetivos

- Implementar H2.1 (registro de despesa) e H4.1 (dashboard mensal) de ponta a ponta.
- Listar as categorias padrão do usuário de demonstração para alimentar o formulário.
- Persistir categorias e despesas em PostgreSQL.
- Aplicar RN02–RN05, RN08, RN10 e RN13 no recorte implementado.
- Oferecer uma interface web responsiva em português para demonstração.
- Executar testes automatizados de domínio, aplicação e HTTP com relógio controlável.
- Registrar resultados observados, limitações e como a IA apoiou o desenvolvimento.
- Manter as specs anteriores e criar uma spec de recorte da Sprint 5 com rastreabilidade explícita.

## Fora do escopo

- Cadastro, login, logout e recuperação de senha (H1.1–H1.3).
- Criação de categorias personalizadas (H3.1).
- Relatório e gráfico por categoria (H5.1).
- Edição e exclusão de despesas.
- Implantação pública, envio de e-mail, disponibilidade e ensaio para 10.000 usuários.
- Garantias de segurança de produção, pois autenticação e HTTPS não integram este recorte.

Essas exclusões não removem requisitos das specs base; apenas registram o que não será declarado implementado na Sprint 5.

## Abordagens consideradas

### 1. Jornada completa de conta até dashboard

Implementaria cadastro, login, sessão, categorias, despesa e dashboard. É o caminho mais próximo da jornada integral da SPEC-000, mas dilui o tempo entre muitas funcionalidades auxiliares e amplia o risco de uma entrega incompleta.

### 2. Fatia vertical de despesa e dashboard — escolhida

Implementa formulário React, API Express, regras de domínio e persistência PostgreSQL para registrar a despesa e recarregar o dashboard. Um middleware de identidade de demonstração fornece no servidor um usuário fixo, sem aceitar `usuarioId` do cliente.

É a menor fatia que demonstra entrada, regras, persistência e saída visível, preservando as fronteiras arquiteturais. A substituição futura do middleware de demonstração por sessão opaca não altera Controllers, Services, domínio ou Repositories.

### 3. API sem interface web

Seria mais rápida e permitiria testar os contratos REST, mas produziria evidência visual fraca e não demonstraria a experiência curta de registro prevista em RNF02.

## Recorte funcional

### Jornada demonstrável

1. O usuário abre a aplicação e o backend o associa ao usuário de demonstração configurado no servidor.
2. O frontend consulta `GET /api/categorias` e `GET /api/dashboard`.
3. O usuário informa valor e categoria; data vem preenchida com hoje em `America/Sao_Paulo`; descrição é opcional.
4. O frontend envia `POST /api/despesas` sem `usuarioId`.
5. O Controller valida a forma do JSON e chama `DespesaService` com a identidade entregue pelo middleware.
6. O Service confirma que a categoria pertence ao usuário e cria `Dinheiro` e `Despesa` válidos.
7. O Repository persiste a despesa em PostgreSQL.
8. A API responde `201` e o frontend consulta novamente `GET /api/dashboard`.
9. O total e a lista de despesas recentes passam a refletir o registro confirmado.

### Estados da interface

- carregamento inicial;
- dashboard vazio com chamada para registrar a primeira despesa;
- formulário válido e submissão em andamento;
- confirmação de registro;
- erros de validação junto ao formulário;
- indisponibilidade da API com opção de tentar novamente;
- dashboard com total mensal e até dez despesas recentes.

### Esboço textual

```text
┌──────────────────────────────────────────────────────────────┐
│ MeuControle                          Novembro de 2026        │
│ Registre agora, entenda o mês.                               │
├───────────────────────────┬──────────────────────────────────┤
│ Nova despesa              │ Resumo do mês                    │
│ Valor [ R$ 0,00        ]  │ Total gasto       R$ 120,50      │
│ Categoria [Alimentação▼]  │                                  │
│ Data [17/12/2026        ]  │ Últimos registros                │
│ Descrição [opcional    ]  │ Alimentação  R$ 20,50  17/12    │
│ [ Registrar despesa ]     │ Transporte   R$ 100,00 16/12    │
└───────────────────────────┴──────────────────────────────────┘
```

Em telas estreitas, o resumo fica abaixo do formulário. Não haverá gráfico nesta fatia.

## Arquitetura executável

### Estrutura

```text
package.json                 workspaces e comandos agregados
compose.yaml                 PostgreSQL, backend e frontend
backend/
  src/domain/                Dinheiro, Despesa, Periodo e erros
  src/application/           DespesaService e ConsultaFinanceiraService
  src/presentation/http/     Controllers, rotas, DTOs e middleware demo
  src/infrastructure/        repositories PostgreSQL, migração e relógio
  src/composition/           criação da aplicação e injeção
  tests/                     domínio, aplicação e HTTP
frontend/
  src/                       tela, componentes e cliente HTTP
docs/sprint-5/               implementação, testes, IA e evidências
.agents/spec/
  spec-003-recorte-mvp-sprint-5.md
```

O projeto usará npm workspaces, TypeScript, Node.js, Express, React, Vite, PostgreSQL, Vitest e Supertest. As versões serão fixadas nos manifests e no lockfile.

### Dependências e responsabilidades

- **Frontend:** coleta dados, faz validações de experiência, envia JSON e renderiza estados; não calcula o total como fonte de verdade.
- **Middleware de demonstração:** injeta o UUID configurado de um usuário pré-criado. É um adaptador temporário e explícito; o cliente não escolhe a identidade.
- **Controller:** valida tipos/forma, chama o Service e traduz erros para 400, 404 ou 422.
- **DespesaService:** verifica categoria própria, aplica hoje quando a data é omitida, cria o domínio e persiste.
- **ConsultaFinanceiraService:** calcula o período do mês e solicita ao Repository total e dez recentes no mesmo usuário/período.
- **Domínio:** valida dinheiro, data não futura e descrição; não importa Express ou PostgreSQL.
- **Repositories:** contratos consumidos pela aplicação; adaptadores PostgreSQL executam SQL parametrizado e sempre filtram por `usuarioId`.

## Persistência e dados de demonstração

O banco terá as tabelas mínimas `usuarios`, `categorias` e `despesas`. O usuário e as categorias Alimentação, Transporte e Lazer serão inseridos idempotentemente pela migração de demonstração.

- dinheiro: `BIGINT` em centavos, com `CHECK > 0`;
- data: `DATE`;
- descrição: `VARCHAR(255)` nula;
- IDs: UUID;
- unicidade: `(usuario_id, nome_normalizado)` em categorias;
- propriedade: FK composta de despesa para `(categoria_id, usuario_id)`;
- consultas: índice `(usuario_id, data DESC, id DESC)`.

Os volumes Docker tornam os dados persistentes entre reinicializações. Um comando documentado restaura somente o ambiente local de demonstração.

## Contratos HTTP do recorte

### `GET /api/categorias`

Retorna `200` com categorias do usuário de demonstração:

```json
{ "categorias": [{ "id": "uuid", "nome": "Alimentação" }] }
```

### `POST /api/despesas`

Entrada:

```json
{
  "valor": "12.50",
  "categoriaId": "uuid",
  "data": "2026-12-17",
  "descricao": "Almoço"
}
```

`data` e `descricao` são opcionais. O retorno é `201`, com `Location: /api/despesas/:id` e a despesa criada. Valores inválidos, data futura ou descrição longa retornam `422`; JSON/tipos incorretos retornam `400`; categoria ausente ou de outro usuário retorna `404`.

### `GET /api/despesas/:id`

Retorna `200` para despesa própria ou `404` sem distinguir inexistência e outro proprietário.

### `GET /api/dashboard`

Retorna `200`:

```json
{
  "periodo": { "inicio": "2026-12-01", "fimExclusivo": "2027-01-01" },
  "total": "12.50",
  "recentes": [
    {
      "id": "uuid",
      "valor": "12.50",
      "data": "2026-12-17",
      "descricao": "Almoço",
      "categoria": { "id": "uuid", "nome": "Alimentação" }
    }
  ]
}
```

Todos os valores monetários públicos são strings com duas casas decimais.

## Validação e tratamento de erros

- `Dinheiro` aceita somente string decimal positiva com uma ou duas casas e converte para centavos sem ponto flutuante.
- Data segue `YYYY-MM-DD`, precisa existir no calendário e não pode ser posterior a hoje em `America/Sao_Paulo`.
- Descrição tem no máximo 255 caracteres; string vazia após trim vira ausência.
- A categoria precisa ser encontrada pelo par `id + usuarioId`.
- Erros esperados usam `{ "erro": { "codigo": "...", "mensagem": "..." } }`.
- Erros inesperados retornam `500` genérico e são registrados sem dados sensíveis.
- O frontend mantém os dados confirmados quando uma tentativa falha.

## Testes e evidências

### Casos automatizados mínimos

- CT-005: aceitar `0.01`, persistir um centavo e atualizar total.
- CT-006: rejeitar `0.00`, negativo e precisão `1.999` sem persistir.
- CT-007: recusar categoria de outro usuário como 404.
- CT-008: aceitar data passada/descrição 255; recusar data futura, data inexistente e descrição 256.
- CT-011: somar somente o mês atual e limitar recentes a dez com ordem determinística.
- CT-012: retornar total `0.00` e lista vazia.

Testes de domínio e aplicação usarão relógio e repositories em memória. Testes HTTP verificarão status, cabeçalhos, formato de erro e ausência de `usuarioId` no contrato. Um teste de integração PostgreSQL verificará migração, FK de propriedade, persistência e dashboard quando o container estiver disponível.

### Evidências versionadas

- `docs/sprint-5/evidencias/testes.md`: ambiente, comandos, saída observada, status e casos cobertos.
- `docs/sprint-5/evidencias/api.md`: requisições/respostas reais sem cookies ou segredos.
- captura da interface após um registro válido, se a execução local permitir.
- roteiro curto para gravação do vídeo ou demonstração em aula; o vídeo em si não precisa ser versionado.

Nenhum teste será marcado como aprovado antes de ser realmente executado.

## Uso de IA

`docs/sprint-5/implementacao-testes-e-ia.md` registrará:

- ferramenta: OpenAI Codex;
- specs fornecidas como contexto;
- decisões tomadas a partir de RN02–RN05, RN08, RN10 e RN13;
- exemplo de teste/código proposto com IA;
- revisão aplicada, incluindo pelo menos um ajuste motivado por teste ou revisão de diff;
- limitações e itens que o autor precisa compreender antes da apresentação.

O registro não alegará revisão humana que não tenha ocorrido. Ele distinguirá geração assistida, verificação automatizada e validação que ainda depende do responsável pelo projeto.

## Atualização das specs e rastreabilidade

Será criada a SPEC-003 para declarar o recorte e a exceção temporária do middleware de demonstração. SPEC-000, SPEC-001 e SPEC-002 serão preservadas como baseline; apenas referências de estado serão atualizadas quando necessário para não continuarem dizendo que nenhum MVP existe.

A matriz ligará H2.1 e H4.1 aos arquivos de código e evidências. Histórias fora do recorte continuarão como não implementadas.

## Execução e demonstração

O caminho principal será:

```bash
docker compose up --build
```

O README informará URL, pré-requisitos, comandos de teste, restauração do banco e limitações. Também haverá comandos npm para desenvolvimento sem reconstruir todos os containers.

A demonstração deve mostrar o estado vazio, um registro válido, a atualização do total e uma tentativa inválida que não altera o dashboard.

## Critérios de conclusão

- aplicação sobe a partir de instruções reproduzíveis;
- formulário registra uma despesa válida em PostgreSQL;
- dashboard é recarregado a partir do backend e mostra total/lista corretos;
- regras do recorte têm testes automatizados verdes;
- documentação contém resultados observados e uso de IA;
- specs base permanecem disponíveis e a SPEC-003 explicita limitações;
- nenhuma história fora do recorte é declarada implementada.

## Decisões deixadas ao implementador

- divisão exata de componentes visuais dentro da tela única;
- nomes internos de funções e arquivos, mantendo as responsabilidades definidas;
- biblioteca de validação de DTOs, desde que não replique regras do domínio;
- detalhes de CSS, respeitando responsividade, contraste e estados descritos;
- mecanismo idempotente de execução das migrações no ambiente local.
