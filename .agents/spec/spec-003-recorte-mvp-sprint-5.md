# SPEC-003 — Recorte do MVP da Sprint 5

## 1. Estado e objetivo

Esta especificação registra o recorte **implementado** na Sprint 5: o fluxo vertical de registrar uma despesa (H2.1) e consultar o dashboard do mês atual (H4.1). A listagem das três categorias padrão é uma dependência desse fluxo. O código executável convive com a baseline completa das SPEC-000 a SPEC-002, mas não declara todo o produto concluído.

O objetivo verificável é permitir que uma pessoa no ambiente local selecione categoria, valor, data e descrição, receba a confirmação da persistência e veja o total e os lançamentos recentes recalculados pelo servidor.

## 2. Revisão das specs e inconsistências resolvidas

A revisão preservou a modelagem de `Despesa`, `Categoria`, `Dinheiro`, `DataCivil` e `Periodo`. Foram feitos estes ajustes justificados para que o recorte fosse pequeno, completo e demonstrável:

1. A baseline previa cadastro e sessão antes das despesas. Como autenticação não pertence ao recorte, um middleware fornece no servidor o **usuário de demonstração** `11111111-1111-4111-8111-111111111111`. O frontend nunca envia `usuarioId`. Essa é uma exceção local, não um mecanismo de autenticação pronto.
2. A baseline descrevia categorias personalizadas. Nesta Sprint, somente a consulta das categorias padrão é necessária ao formulário; criação e normalização de novas categorias permanecem não implementadas.
3. A arquitetura previa React, Express e PostgreSQL sem versões fixadas. O MVP fixa Node 22, React 19.3.1, Express 5.3.0, PostgreSQL 18, TypeScript 7.1.2 e Vitest 5.1.2 no lockfile.
4. A identidade é estabelecida antes do Controller mesmo no modo de demonstração. Assim, a cadeia Controller → Service → domínio/Repository continua igual à arquitetura planejada.

## 3. Funcionalidades e critérios de aceite

### 3.1 Registrar despesa — H2.1

Entrada: categoria própria, valor decimal como string, data civil não futura e descrição opcional. A data inicial da interface corresponde ao dia em `America/Sao_Paulo`.

Critérios:

- valor mínimo `0.01` é aceito sem ponto flutuante;
- `0.00`, valor negativo, mais de duas casas, vírgula ou espaços externos são rejeitados sem arredondamento;
- uma categoria inexistente ou de outro proprietário produz o mesmo `404`;
- a data não pode ser futura ou inexistente e a descrição tem no máximo 255 caracteres;
- o botão fica indisponível durante o envio, evitando dois POSTs por clique repetido;
- depois do `201`, o frontend consulta novamente o dashboard, em vez de calcular um total paralelo.
- se o `201` for confirmado e somente a consulta seguinte falhar, o formulário é limpo e a nova tentativa repete apenas o dashboard; a despesa não é enviada novamente.

### 3.2 Dashboard mensal — H4.1

Saída: intervalo do mês corrente, soma exata das despesas e no máximo dez registros recentes. A ordem é `data DESC, id DESC`; o período usa início inclusivo e fim exclusivo.

Critérios:

- sem despesas, retorna total `0.00` e lista vazia;
- despesas fora do mês não entram na soma ou na lista;
- total e recentes são lidos em uma consulta SQL, preservando o mesmo snapshot;
- a interface apresenta total, estado vazio ou linhas recentes sem tratar ausência de dados como erro.

## 4. Regras de negócio implementadas

| Regra | Aplicação no recorte |
| --- | --- |
| RN02 | Services e Repositories sempre recebem a identidade do servidor e consultam por proprietário. |
| RN03 | `Dinheiro` converte string decimal em centavos `bigint`; PostgreSQL usa `BIGINT CHECK > 0`. |
| RN04 | A categoria é buscada pelo par ID/proprietário e a FK composta reforça a invariância no banco. |
| RN05 | `Despesa` valida data não futura e descrição de até 255 caracteres. |
| RN08 | Consulta mensal soma o intervalo corrente e limita a lista a dez itens. |
| RN10 | O dashboard vazio devolve `0.00` e `[]` e possui representação própria na interface. |
| RN13 | `DataCivil` e `Periodo` calculam hoje/mês em `America/Sao_Paulo`. |

RN01, RN06, RN07, RN09, RN11 e RN12 permanecem na baseline, mas as funcionalidades que as exercitam não foram implementadas neste recorte.

## 5. Modelo e componentes executáveis

- **Entidade `Despesa`:** raiz com ID, proprietário, categoria, `Dinheiro`, `DataCivil` e descrição opcional.
- **Entidade `Categoria`:** referência de classificação pertencente a um usuário; três registros padrão são carregados pela migração.
- **Objetos de valor:** `Dinheiro`, `DataCivil` e `Periodo` concentram invariantes monetárias e temporais.
- **Services:** `CategoriaService`, `DespesaService` e `ConsultaFinanceiraService` coordenam os casos de uso.
- **Repository:** portas de categoria, despesa e consulta financeira são implementadas por adaptadores PostgreSQL; implementações em memória apoiam testes.
- **Controller:** valida a forma do JSON, obtém a identidade confiável do middleware, chama um Service e traduz erros para HTTP.
- **Frontend:** cliente React envia entradas e renderiza saídas; não importa domínio nem acessa PostgreSQL.

O PostgreSQL possui `usuarios`, `categorias` e `despesas`. Dinheiro é armazenado em centavos inteiros, e a relação `(categoria_id, usuario_id)` impede que uma despesa use categoria alheia mesmo se houver erro fora do banco.

## 6. Comunicação REST

| Método e rota | Entrada | Saída principal |
| --- | --- | --- |
| `GET /api/categorias` | identidade demo estabelecida no servidor | `200 { categorias: [{ id, nome }] }` |
| `POST /api/despesas` | `{ valor, categoriaId, data?, descricao? }` | `201`, cabeçalho `Location` e DTO confirmado |
| `GET /api/despesas/:id` | ID na rota e identidade do servidor | `200` com despesa própria ou `404` |
| `GET /api/dashboard` | identidade demo estabelecida no servidor | `200 { periodo, total, recentes }` |

Forma/tipo inválido retorna `400`; regra de domínio, `422`; recurso ausente ou alheio, `404`; falha inesperada, `500` genérico. Stack, SQL e configuração não fazem parte da resposta.

```mermaid
sequenceDiagram
  actor P as Pessoa
  participant F as Frontend React
  participant C as Middleware + Controller
  participant S as DespesaService
  participant R as Repository PostgreSQL
  participant B as PostgreSQL
  P->>F: preenche e confirma despesa
  F->>C: POST /api/despesas
  C->>S: registrar(usuarioDemo, DTO)
  S->>R: buscar categoria e salvar
  R->>B: SELECT + INSERT parametrizados
  B-->>C: registro confirmado
  C-->>F: 201 + Location
  F->>C: GET /api/dashboard
  C-->>F: 200 + total e recentes
  F-->>P: confirma e atualiza o extrato
```

## 7. Rastreabilidade de implementação e testes

| Requisito | Código principal | Casos documentados | Testes automatizados |
| --- | --- | --- | --- |
| H2.1; RN03, RN05, RN13 | `backend/src/domain` e `backend/src/application/despesa-service.ts` | CT-005, CT-006, CT-008 | `backend/tests/domain` e `backend/tests/application/despesa-service.test.ts` |
| H2.1; RN02, RN04 | `despesa-service.ts`, `despesa-repository-pg.ts`, FK composta | CT-007 | testes de aplicação, HTTP e integração PostgreSQL |
| H4.1; RN08, RN10, RN13 | `consulta-financeira-service.ts` e `consulta-financeira-repository-pg.ts` | CT-011, CT-012 | testes de aplicação e interface |
| Fluxo web H2.1 → H4.1 | `frontend/src/App.tsx` e componentes | CT-005, CT-006, CT-012 | `frontend/src/App.test.tsx` e evidência ponta a ponta |

Os resultados observados estão em [casos de teste](../../docs/testes/casos-de-teste.md) e nas [evidências da Sprint 5](../../docs/sprint-5/evidencias/testes.md).

## 8. Decisões e justificativas

- Aritmética monetária inteira evita arredondamento silencioso em todas as camadas.
- Data civil separada de instante evita que UTC desloque o dia ou o mês de São Paulo.
- Repositories como portas mantêm o domínio testável e isolado de SQL.
- A FK composta aplica defesa em profundidade para propriedade da categoria.
- O dashboard calculado na leitura evita total duplicado e divergente.
- Docker Compose reduz o custo de reproduzir banco, API e interface na demonstração local.

## 9. Fora do recorte e limitações

Ficam **não implementados**: cadastro, login/logout, recuperação de senha, categorias personalizadas, relatório por categoria, edição/exclusão de despesa, HTTPS/CSRF de produção e medições dos RNFs. A identidade demo torna o ambiente adequado a avaliação local, não a produção ou uso multiusuário.

Os diagramas completos de domínio e arquitetura da Sprint 3 permanecem nas fontes [domínio](../../docs/diagramas/dominio.mmd), [arquitetura](../../docs/diagramas/arquitetura.mmd) e [sequência planejada](../../docs/diagramas/registro-despesa.mmd). Esta spec registra quais partes desses modelos ganharam código na Sprint 5.
