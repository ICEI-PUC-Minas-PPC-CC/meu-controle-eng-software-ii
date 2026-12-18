# Casos de teste do MeuControle

## 1. Objetivo e escopo

Este documento define casos de teste para verificar as histórias de usuário e as regras de negócio do MeuControle. Os cenários foram derivados da [análise de requisitos](../sprint-1/analise-requisitos.md), da [modelagem do domínio](../sprint-3/modelagem-dominio.md) e dos [contratos REST da arquitetura](../../.agents/spec/spec-002-arquitetura-meu-controle.md).

Foram selecionadas as funcionalidades de cadastro, autenticação, recuperação de senha, registro de despesas, categorias, dashboard e relatório por categoria. Os casos cobrem fluxos positivos, negativos, segurança entre contas e valores-limite.

## 2. Estado da execução

O planejamento original foi criado em 3 de novembro de 2026. Em 17 de dezembro de 2026, a Sprint 5 implementou o recorte H2.1/H4.1 descrito na [SPEC-003](../../.agents/spec/spec-003-recorte-mvp-sprint-5.md). O estado atual é:

- **Aprovados no recorte:** CT-005, CT-006, CT-007, CT-008, CT-011 e a parte de dashboard de CT-012.
- **Não executados:** CT-001–CT-004, CT-009, CT-010, CT-013 e a parte de relatório de CT-012, pois suas funcionalidades não pertencem ao MVP implementado.
- **Evidências:** [execução automatizada](../sprint-5/evidencias/testes.md) e [fluxo REST/interface](../sprint-5/evidencias/api.md).

Quando o MVP estiver disponível, cada execução deverá registrar data, versão ou commit testado, ambiente, executor, resultado obtido, status (`Aprovado`, `Reprovado` ou `Bloqueado`) e evidências, como capturas de tela, respostas da API ou logs sem dados sensíveis.

## 3. Convenções de execução

- Os testes funcionais usam as rotas REST definidas na arquitetura. O contrato final poderá acrescentar campos, mas não deverá alterar os resultados de negócio descritos aqui sem atualização rastreável dos requisitos.
- O banco deve ser restaurado para um estado conhecido antes de cada caso, exceto quando os passos criarem explicitamente os dados necessários.
- O relógio do ambiente de teste deve ser controlável. Datas civis e o mês atual usam `America/Sao_Paulo`; instantes de sessão e recuperação usam UTC, conforme RN13.
- Valores monetários são enviados como strings decimais e conferidos em centavos, sem arredondamento silencioso.
- “Sessão de Ana” e “sessão de Bruno” significam cookies obtidos por `POST /api/auth/login` para contas diferentes. O cliente não envia `usuarioId` no corpo.
- Códigos HTTP esperados seguem a baseline: `201` para criação, `200` para consulta/login, `204` para operação sem corpo, `202` para solicitação de recuperação, `401` para falta de autenticação, `404` para recurso inexistente ou de outro proprietário, `409` para duplicidade e `422` para validação.

### Dados-base

| Pessoa | Nome | E-mail | Senha válida |
| --- | --- | --- | --- |
| Ana | Ana Silva | `ana.silva@example.com` | `Senha segura` |
| Bruno | Bruno Costa | `bruno.costa@example.com` | `Outra senha!` |

As duas senhas têm 12 caracteres e atendem ao limite mínimo da baseline.

## 4. Matriz resumida

| ID | Título | História e regras | Prioridade | Tipo |
| --- | --- | --- | --- | --- |
| CT-001 | Cadastrar conta válida e criar categorias iniciais | H1.1; RN01, RN07 | Alta | Funcional positivo; integração |
| CT-002 | Impedir e-mail duplicado após normalização | H1.1; RN01 | Alta | Funcional negativo; validação |
| CT-003 | Entrar, acessar recurso protegido e sair | H1.2; RN02, RN11 | Alta | Funcional positivo; segurança |
| CT-004 | Redefinir senha com token temporário de uso único | H1.3; RN11, RN12 | Alta | Funcional; segurança; valor-limite |
| CT-005 | Registrar a menor despesa monetária válida | H2.1; RN03–RN05, RN13 | Alta | Funcional positivo; valor-limite |
| CT-006 | Rejeitar valores de despesa inválidos | H2.1; RN03 | Alta | Funcional negativo; valor-limite |
| CT-007 | Impedir uso de categoria de outra conta | H2.1, H3.1; RN02, RN04 | Alta | Segurança; autorização negativa |
| CT-008 | Validar data e tamanho da descrição | H2.1; RN05, RN13 | Média | Funcional; valores-limite |
| CT-009 | Normalizar categoria e limitar duplicidade à conta | H3.1; RN02, RN06 | Média | Funcional negativo; isolamento |
| CT-010 | Validar limites do nome da categoria | H3.1; RN06 | Média | Funcional; valores-limite |
| CT-011 | Calcular dashboard do mês e limitar recentes a dez | H4.1; RN08, RN13 | Alta | Funcional positivo; integração |
| CT-012 | Exibir dashboard e relatório vazios sem erro | H4.1, H5.1; RN10 | Média | Funcional positivo; estado vazio |
| CT-013 | Agregar relatório e percentuais com aritmética exata | H4.1, H5.1; RN03, RN09 | Alta | Funcional positivo; cálculo |

## 5. Casos de teste detalhados

### CT-001 — Cadastrar conta válida e criar categorias iniciais

- **Requisito relacionado:** H1.1 — criar conta; RN01 — campos obrigatórios e e-mail normalizado único; RN07 — categorias iniciais.
- **Prioridade:** Alta.
- **Tipo:** Funcional positivo; integração entre cadastro, persistência e categorias.
- **Pré-condições:** não existe conta com e-mail normalizado `ana.silva@example.com`; banco em estado conhecido.
- **Dados de entrada:** nome `Ana Silva`; e-mail ` ANA.SILVA@example.com `; senha `Senha segura`.

**Passos:**

1. Enviar `POST /api/auth/cadastro` com os dados informados.
2. Conferir a resposta e os cabeçalhos.
3. Autenticar com `ana.silva@example.com` e a mesma senha.
4. Com a sessão de Ana, enviar `GET /api/categorias`.

**Resultado esperado:**

- O cadastro retorna `201`, sem hash de senha, token interno, stack trace ou cookie de login automático.
- O e-mail é persistido de forma normalizada, sem espaços externos e em minúsculas.
- O login posterior funciona com a senha informada.
- A conta possui exatamente as categorias padrão `Alimentação`, `Transporte` e `Lazer`, todas pertencentes a Ana.
- Usuário e categorias são confirmados juntos; não há cadastro parcial.

### CT-002 — Impedir e-mail duplicado após normalização

- **Requisito relacionado:** H1.1; RN01.
- **Prioridade:** Alta.
- **Tipo:** Funcional negativo; validação de unicidade e normalização.
- **Pré-condições:** a conta de Ana já existe com e-mail normalizado `ana.silva@example.com`.
- **Dados de entrada:** nome `Ana Duplicada`; e-mail `  ana.silva@EXAMPLE.COM `; senha `Outra senha!`.

**Passos:**

1. Contar as contas e categorias associadas a Ana no estado inicial por meio de fixture ou inspeção de persistência do ambiente de teste.
2. Enviar `POST /api/auth/cadastro` com os dados duplicados.
3. Repetir a contagem.

**Resultado esperado:**

- A operação retorna `409` com mensagem compreensível e sem detalhes internos.
- Nenhuma segunda conta é criada e nenhuma categoria padrão adicional é persistida.
- A conta original permanece utilizável.

### CT-003 — Entrar, acessar recurso protegido e sair

- **Requisito relacionado:** H1.2 — entrar e sair; RN02 — acesso somente aos dados próprios; RN11 — validade e revogação da sessão.
- **Prioridade:** Alta.
- **Tipo:** Funcional positivo; segurança de sessão.
- **Pré-condições:** conta de Ana cadastrada e sem sessão ativa no cliente de teste.
- **Dados de entrada:** e-mail `ana.silva@example.com`; senha `Senha segura`.

**Passos:**

1. Enviar `POST /api/auth/login` com as credenciais de Ana.
2. Conferir o cookie recebido.
3. Enviar `GET /api/dashboard` com o cookie.
4. Enviar `DELETE /api/auth/sessao` com o mesmo cookie.
5. Repetir `GET /api/dashboard` com o cookie revogado.

**Resultado esperado:**

- O login retorna `200` e define cookie opaco com `HttpOnly`, `Secure`, `SameSite=Lax` e `Path=/`.
- O dashboard autenticado retorna `200` e somente dados de Ana.
- O logout retorna `204`, revoga a sessão no servidor e remove o cookie no cliente.
- A tentativa posterior retorna `401` e não fornece dados financeiros.

### CT-004 — Redefinir senha com token temporário de uso único

- **Requisito relacionado:** H1.3 — recuperar acesso; RN11 — invalidar sessões; RN12 — token de uso único válido por 30 minutos.
- **Prioridade:** Alta.
- **Tipo:** Funcional positivo e negativo; segurança; valor-limite temporal.
- **Pré-condições:** conta de Ana cadastrada; uma sessão de Ana ativa; relógio fixado em `2026-11-03T15:00:00Z`; adaptador de e-mail de teste capaz de recuperar o link sem expor o token em logs públicos.
- **Dados de entrada:** e-mail `ana.silva@example.com`; nova senha `Nova senha 2026`.

**Passos:**

1. Enviar `POST /api/auth/recuperacao` para o e-mail de Ana e conferir retorno `202` com mensagem genérica.
2. Obter o token no adaptador de e-mail de teste.
3. Avançar o relógio para `2026-11-03T15:29:59Z`.
4. Enviar `POST /api/auth/redefinicao` com o token e a nova senha.
5. Tentar acessar `GET /api/dashboard` com a sessão existente antes da redefinição.
6. Tentar login primeiro com a senha antiga e depois com a nova senha.
7. Tentar usar novamente o mesmo token.
8. Em uma nova execução isolada, solicitar outro token, avançar o relógio exatamente para seu instante de expiração (`+30 min`) e tentar redefinir a senha.

**Resultado esperado:**

- O token usado em `+29 min 59 s` redefine a senha uma única vez e a operação sem corpo retorna `204`.
- A sessão anterior deixa de autorizar acesso; a senha antiga é recusada e a nova é aceita.
- A reutilização do token e o token no instante de expiração são rejeitados, sem nova alteração de senha.
- Os tokens pendentes anteriores e as sessões de Ana são invalidados na mesma transação da redefinição.

### CT-005 — Registrar a menor despesa monetária válida

- **Requisito relacionado:** H2.1 — registrar despesa; RN03 — valor positivo com duas casas; RN04 — categoria própria; RN05 — data e descrição; RN13 — fuso.
- **Prioridade:** Alta.
- **Tipo:** Funcional positivo; valor-limite inferior; integração.
- **Pré-condições:** conta e sessão de Ana; categoria `Alimentação` de Ana; relógio em `2026-11-03T12:00:00-03:00`; dashboard inicial com total conhecido.
- **Dados de entrada:** valor `0.01`; `categoriaId` da categoria de Ana; data `2026-11-03`; descrição omitida.

**Passos:**

1. Enviar `POST /api/despesas` com os dados informados e sem `usuarioId`.
2. Guardar o identificador devolvido.
3. Enviar `GET /api/despesas/:id` com a sessão de Ana.
4. Enviar `GET /api/dashboard`.

**Resultado esperado:**

- A criação retorna `201` e persiste exatamente 1 centavo em BRL, sem erro binário ou arredondamento.
- A descrição ausente é aceita e a despesa fica associada a Ana e à categoria informada.
- A consulta da despesa retorna `200` com valor `0.01` e data `2026-11-03`.
- O total mensal aumenta exatamente em `0.01`.

**Resultado obtido:** os testes de domínio, Service, HTTP e PostgreSQL confirmaram `0.01` como 1 centavo, resposta `201`, consulta pelo ID e aumento exato do dashboard, sem `usuarioId` no cliente.

**Status:** Aprovado.

**Evidência:** [suíte e integração CT-005](../sprint-5/evidencias/testes.md).

### CT-006 — Rejeitar valores de despesa inválidos

- **Requisito relacionado:** H2.1; RN03.
- **Prioridade:** Alta.
- **Tipo:** Funcional negativo; valores-limite e precisão monetária.
- **Pré-condições:** conta e sessão de Ana; categoria própria válida; relógio em 3 de novembro de 2026; total inicial do dashboard registrado.
- **Dados de entrada:** executar separadamente com valores `0.00`, `-0.01` e `1.999`; mesma categoria e data atual.

**Passos:**

1. Para cada valor, restaurar o total inicial conhecido.
2. Enviar `POST /api/despesas`.
3. Consultar o dashboard e a lista de despesas de Ana.

**Resultado esperado:**

- Cada tentativa retorna `422`; `1.999` não é arredondado para `2.00`.
- Nenhuma despesa é persistida.
- Total e listas permanecem inalterados após cada tentativa.

**Resultado obtido:** `0.00`, `-0.01` e `1.999` foram recusados com código de domínio `VALOR_INVALIDO`, sem item no Repository; o teste de interface também preservou o resumo após erro `422`.

**Status:** Aprovado.

**Evidência:** [suíte CT-006](../sprint-5/evidencias/testes.md) e [resposta REST inválida](../sprint-5/evidencias/api.md).

### CT-007 — Impedir uso de categoria de outra conta

- **Requisito relacionado:** H2.1 e H3.1; RN02 — isolamento; RN04 — categoria do mesmo proprietário.
- **Prioridade:** Alta.
- **Tipo:** Segurança; autorização negativa; integração.
- **Pré-condições:** contas e sessões de Ana e Bruno; categoria personalizada `Trabalho` pertencente a Bruno; UUID dessa categoria conhecido pelo executor; total inicial de Ana registrado.
- **Dados de entrada:** sessão de Ana; valor `50.00`; `categoriaId` de Bruno; data atual.

**Passos:**

1. Com a sessão de Ana, enviar `POST /api/despesas` usando o UUID da categoria de Bruno.
2. Consultar dashboard e despesas de Ana.
3. Consultar despesas de Bruno.

**Resultado esperado:**

- A API retorna `404`, sem confirmar se a categoria existe nem revelar nome ou proprietário.
- Nenhuma despesa é persistida para Ana ou Bruno.
- Os totais das duas contas permanecem inalterados.

**Resultado obtido:** o Service e a API ocultaram categoria alheia como `404` e não persistiram despesa; no PostgreSQL, a FK composta recusou diretamente a associação cruzada com erro de integridade. A criação de categorias de H3.1 não foi exercitada.

**Status:** Aprovado no recorte H2.1.

**Evidência:** [testes de isolamento CT-007](../sprint-5/evidencias/testes.md).

### CT-008 — Validar data e tamanho da descrição

- **Requisito relacionado:** H2.1; RN05 — data não futura e descrição de até 255 caracteres; RN13 — hoje em `America/Sao_Paulo`.
- **Prioridade:** Média.
- **Tipo:** Funcional positivo e negativo; valores-limite.
- **Pré-condições:** conta e sessão de Ana; categoria própria; relógio fixado em `2026-11-03T12:00:00-03:00`.
- **Dados de entrada:** valor `10.00` e as variações abaixo, executadas isoladamente.

| Variação | Data | Descrição | Resultado esperado |
| --- | --- | --- | --- |
| A | `2026-11-02` | omitida | `201`; data passada aceita |
| B | `2026-11-03` | `D` repetido 255 vezes | `201`; limite aceito |
| C | `2026-11-04` | omitida | `422`; data futura recusada |
| D | `2026-11-03` | `D` repetido 256 vezes | `422`; limite excedido recusado |
| E | `2026-02-30` | omitida | `422`; data civil inexistente recusada |

**Passos:**

1. Restaurar o estado inicial antes de cada variação.
2. Enviar `POST /api/despesas` com os dados da linha correspondente.
3. Consultar a despesa quando criada e o dashboard em todos os casos.

**Resultado esperado:**

- Somente A e B são persistidas, preservando exatamente data e descrição recebidas.
- C, D e E não alteram despesas nem total mensal.
- Nenhuma validação depende do fuso do computador do cliente.

**Resultado obtido:** testes automatizados aceitaram data passada e descrição com 255 caracteres; rejeitaram data futura, `2026-02-30` e 256 caracteres. A virada `02:59Z/03:00Z` confirmou o calendário de `America/Sao_Paulo`.

**Status:** Aprovado.

**Evidência:** [testes de datas e limites CT-008](../sprint-5/evidencias/testes.md).

### CT-009 — Normalizar categoria e limitar duplicidade à conta

- **Requisito relacionado:** H3.1 — criar categorias próprias; RN02 — isolamento; RN06 — normalização e unicidade por usuário.
- **Prioridade:** Média.
- **Tipo:** Funcional negativo; normalização; isolamento entre contas.
- **Pré-condições:** contas e sessões de Ana e Bruno; nenhuma delas possui categoria normalizada `trabalho`.
- **Dados de entrada:** ` Trabalho ` e `trabalho`.

**Passos:**

1. Com a sessão de Ana, enviar `POST /api/categorias` com nome ` Trabalho `.
2. Com a sessão de Ana, repetir a criação com nome `trabalho`.
3. Com a sessão de Bruno, criar categoria `trabalho`.
4. Listar categorias de cada conta.

**Resultado esperado:**

- A primeira criação de Ana retorna `201` e normaliza o nome por trim e minúsculas para fins de comparação.
- A segunda criação de Ana retorna `409` e não cria duplicata.
- A criação de Bruno retorna `201`, pois a unicidade é por usuário.
- Cada listagem contém apenas categorias do usuário autenticado.

### CT-010 — Validar limites do nome da categoria

- **Requisito relacionado:** H3.1; RN06 — nome de 1 a 60 caracteres após trim.
- **Prioridade:** Média.
- **Tipo:** Funcional positivo e negativo; valores-limite.
- **Pré-condições:** conta e sessão de Ana; nomes normalizados ainda não utilizados.
- **Dados de entrada:** `A`; `C` repetido 60 vezes; três espaços; `C` repetido 61 vezes.

**Passos:**

1. Restaurar o estado inicial antes de cada variação.
2. Enviar `POST /api/categorias` com o nome da variação.
3. Listar as categorias de Ana.

**Resultado esperado:**

- Nomes com 1 e 60 caracteres após trim retornam `201` e aparecem uma única vez na lista.
- Nome vazio após trim e nome com 61 caracteres retornam `422`.
- Tentativas inválidas não persistem categoria.

### CT-011 — Calcular dashboard do mês e limitar recentes a dez

- **Requisito relacionado:** H4.1 — total e últimas despesas; RN08 — mês atual e dez recentes; RN13 — período com fim exclusivo.
- **Prioridade:** Alta.
- **Tipo:** Funcional positivo; integração; limite de quantidade e período.
- **Pré-condições:** conta e sessão de Ana; relógio em 15 de novembro de 2026; dashboard inicialmente vazio.
- **Dados de entrada:** 12 despesas de `1.00` em novembro de 2026, identificadas E01–E12; E01–E10 têm datas de 1 a 10 de novembro, e E11/E12 têm data 12 de novembro; uma despesa adicional de `100.00` em 31 de outubro de 2026.

**Passos:**

1. Criar as 13 despesas pela API e registrar os IDs retornados.
2. Enviar `GET /api/dashboard` duas vezes no mesmo estado do banco.
3. Comparar total, quantidade, datas, IDs e ordem das duas respostas.

**Resultado esperado:**

- Cada consulta retorna `200`, período de `2026-11-01` inclusivo a `2026-12-01` exclusivo e total `12.00`.
- A despesa de outubro não participa do total nem da lista.
- A lista contém exatamente dez despesas: E03–E12, em data decrescente.
- E11 e E12 mantêm a mesma ordem nas duas respostas, demonstrando desempate determinístico por ID.

**Resultado obtido:** o teste do `ConsultaFinanceiraService` somou doze despesas do mês como `12.00`, excluiu `100.00` de outubro e devolveu exatamente dez recentes em ordem determinística. O Repository PostgreSQL usa a mesma ordenação e uma consulta para total/lista.

**Status:** Aprovado.

**Evidência:** [suíte de dashboard CT-011](../sprint-5/evidencias/testes.md).

### CT-012 — Exibir dashboard e relatório vazios sem erro

- **Requisito relacionado:** H4.1 e H5.1; RN10 — total zero, listas vazias e ausência de divisão por zero.
- **Prioridade:** Média.
- **Tipo:** Funcional positivo; estado vazio; valor-limite zero.
- **Pré-condições:** conta e sessão de Ana; nenhuma despesa cadastrada.
- **Dados de entrada:** não há corpo; consultas do mês atual.

**Passos:**

1. Enviar `GET /api/dashboard`.
2. Enviar `GET /api/relatorios/categorias`.
3. Observar a representação das telas correspondentes no frontend quando disponível.

**Resultado esperado:**

- As duas APIs retornam `200`.
- Dashboard e relatório apresentam total `0.00`; recentes e itens por categoria são listas vazias.
- Não há percentual `NaN`, infinito, divisão por zero ou erro de renderização.
- A interface apresenta estado vazio informativo, sem sugerir falha do sistema.

**Resultado obtido:** `GET /api/dashboard` retornou `200`, `total: "0.00"` e `recentes: []`; o teste React confirmou `R$ 0,00` e o estado vazio. A rota e a tela de relatório por categoria não foram implementadas nem executadas.

**Status:** Aprovado no recorte H4.1; H5.1 não executado.

**Evidência:** [backend e interface CT-012](../sprint-5/evidencias/testes.md).

### CT-013 — Agregar relatório e percentuais com aritmética exata

- **Requisito relacionado:** H4.1 e H5.1; RN03 — dinheiro exato; RN09 — grupos, total e percentuais consistentes.
- **Prioridade:** Alta.
- **Tipo:** Funcional positivo; cálculo; integração entre relatório e dashboard.
- **Pré-condições:** conta e sessão de Ana; categorias `Alimentação` e `Transporte`; relógio dentro do mês de novembro de 2026; nenhuma outra despesa nesse mês.
- **Dados de entrada:** despesa de `12.50` em Alimentação e despesa de `7.50` em Transporte, ambas em novembro; despesa de `100.00` em Alimentação em outubro.

**Passos:**

1. Criar as três despesas.
2. Enviar `GET /api/dashboard`.
3. Enviar `GET /api/relatorios/categorias`.
4. Consultar os registros de cada categoria pela rota `GET /api/despesas?categoriaId=UUID`.

**Resultado esperado:**

- Dashboard e relatório retornam total `20.00`; a despesa de outubro é excluída.
- O relatório apresenta Alimentação com `12.50` e `62.50%`, e Transporte com `7.50` e `37.50%`.
- A soma dos grupos é `20.00`, a soma dos percentuais exibidos é `100.00%` e os detalhes de cada categoria contêm apenas os registros próprios do mês atual.
- Não ocorre perda de centavos ou divergência entre dashboard, grupos e detalhes.

## 6. Registro de execução

Copiar uma linha por caso e por ambiente executado. Links de evidência devem apontar para arquivos versionados sem credenciais, cookies, tokens ou dados pessoais reais.

| Caso | Data/hora | Commit testado | Ambiente | Executor | Resultado obtido | Status | Evidência |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CT-001 | — | — | — | — | Cadastro fora do recorte | Não executado | — |
| CT-002 | — | — | — | — | Cadastro fora do recorte | Não executado | — |
| CT-003 | — | — | — | — | Autenticação fora do recorte | Não executado | — |
| CT-004 | — | — | — | — | Recuperação fora do recorte | Não executado | — |
| CT-005 | 18/12/2026 | `21dd596` | Node 22 + PostgreSQL 18 | Codex, revisado pelo autor | 1 centavo persistido e refletido no dashboard | Aprovado | [testes](../sprint-5/evidencias/testes.md) |
| CT-006 | 18/12/2026 | `21dd596` | Vitest + HTTP/interface | Codex, revisado pelo autor | três valores rejeitados sem persistência | Aprovado | [testes](../sprint-5/evidencias/testes.md) |
| CT-007 | 18/12/2026 | `21dd596` | Service + HTTP + PostgreSQL 18 isolado | Codex, revisado pelo autor | 404 uniforme e FK composta ativa | Aprovado H2.1 | [testes](../sprint-5/evidencias/testes.md) |
| CT-008 | 18/12/2026 | `21dd596` | Domínio + Service | Codex, revisado pelo autor | limites de data/descrição e fuso confirmados | Aprovado | [testes](../sprint-5/evidencias/testes.md) |
| CT-009 | — | — | — | — | Criação de categoria fora do recorte | Não executado | — |
| CT-010 | — | — | — | — | Criação de categoria fora do recorte | Não executado | — |
| CT-011 | 18/12/2026 | `21dd596` | Service + PostgreSQL 18 isolado | Codex, revisado pelo autor | total mensal exato e dez recentes | Aprovado | [testes](../sprint-5/evidencias/testes.md) |
| CT-012 | 18/12/2026 | `21dd596` | API + React | Codex, revisado pelo autor | dashboard vazio correto; relatório não executado | Aprovado H4.1 | [testes](../sprint-5/evidencias/testes.md) |
| CT-013 | — | — | — | — | Relatório fora do recorte | Não executado | — |
