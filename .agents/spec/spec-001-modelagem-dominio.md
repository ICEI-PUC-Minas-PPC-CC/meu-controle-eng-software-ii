# SPEC-001 — Modelagem do domínio do MeuControle

## 1. Identificação e finalidade

- **Sistema:** MeuControle — finanças pessoais.
- **Domínio:** controle de despesas pessoais registradas manualmente.
- **Contexto delimitado:** Controle de Despesas Pessoais.
- **Estado:** especificação da baseline da Sprint 3; sem MVP implementado.
- **Histórias cobertas:** H1.1, H1.2, H1.3, H2.1, H3.1, H4.1 e H5.1.

Esta especificação transforma a [modelagem de domínio da Sprint 3](../../docs/sprint-3/modelagem-dominio.md) em um contrato estruturado para as próximas etapas. O núcleo de valor é registrar um gasto e compreender sua distribuição no mês atual. Identidade e acesso apoiam esse núcleo, sem formar outro contexto ou serviço distribuído no MVP.

## 2. Linguagem e principais conceitos

O vocabulário canônico está no [glossário](../../GLOSSARY.md) e no [domínio do problema](../documentos-dominio/dominio-problema.md). Os termos abaixo orientam nomes de classes, serviços, rotas, mensagens e testes.

| Conceito | Definição no domínio |
| --- | --- |
| Usuário | Pessoa que possui uma conta e acompanha somente suas próprias despesas. |
| Despesa | Gasto registrado manualmente, com valor, data, categoria e descrição opcional. |
| Categoria | Classificação de uma despesa; pode ser padrão ou personalizada e sempre pertence a um usuário. |
| Dinheiro | Quantia exata em reais, representada em centavos e sem arredondamento silencioso da entrada. |
| Período | Intervalo de datas com início inclusivo e fim exclusivo usado nas consultas. |
| Dashboard | Modelo de leitura do mês atual com total gasto e até dez despesas recentes. |
| Relatório por categoria | Modelo de leitura que distribui os gastos do mês entre categorias, com totais e percentuais. |

O MVP não modela receita, conta bancária, investimento, obrigação futura, compartilhamento entre contas ou meta de orçamento. Edição e exclusão de despesas, filtros livres e comparação entre meses permanecem fora da baseline.

## 3. Módulos internos e fronteiras

O contexto delimitado possui quatro módulos internos:

| Módulo | Responsabilidade |
| --- | --- |
| Identidade e Acesso | Cadastro, autenticação, sessão e recuperação de senha. |
| Categorias | Categorias padrão e personalizadas pertencentes ao usuário. |
| Despesas | Validação e registro de gastos manuais. |
| Consultas Financeiras | Dashboard, agregação por categoria e detalhes do mês atual. |

Cada usuário é proprietário de seus registros. As associações entre raízes de agregado usam identificadores; registrar uma despesa não exige carregar o usuário e seu histórico completo. Não há compartilhamento de categorias ou despesas entre contas.

## 4. Entidades e raízes de agregado

| Entidade | Identidade e atributos relevantes | Responsabilidade e invariantes |
| --- | --- | --- |
| `Usuario` | UUID, nome, `emailNormalizado`, `senhaHash`. | Manter identidade e credencial protegida; e-mail normalizado único. Não contém coleções carregadas de todas as despesas. |
| `Categoria` | UUID, `usuarioId`, nome, `nomeNormalizado`, origem `PADRAO` ou `PERSONALIZADA`. | Classificar despesas; nome válido e único por usuário após normalização. Pode existir sem despesa. |
| `Despesa` | UUID, `usuarioId`, `categoriaId`, `Dinheiro`, data civil e descrição opcional. | Representar um gasto válido, positivo e associado a categoria do mesmo proprietário. |
| `Sessao` | UUID, `usuarioId`, `tokenHash`, `expiraEm`, `revogadaEm`. | Autorizar acesso temporário, verificar expiração e permitir revogação. |
| `RecuperacaoSenha` | UUID, `usuarioId`, `tokenHash`, `expiraEm`, `usadaEm`. | Representar solicitação temporária de uso único, distinta da credencial do usuário. |

Todas são raízes de agregado independentes. `Sessao` e `RecuperacaoSenha` são agregados de apoio. `Categoria` não faz parte internamente do agregado `Usuario`, e `Despesa` referencia `Categoria` por ID.

## 5. Objetos de valor e modelos de leitura

| Elemento | Classificação | Contrato |
| --- | --- | --- |
| `Dinheiro` | Objeto de valor imutável | Igualdade por centavos e moeda; BRL no MVP. Soma produz novo valor. Despesa exige valor positivo, mas totais podem ser zero. |
| `Periodo` | Objeto de valor imutável | `inicioInclusivo` anterior a `fimExclusivo`; o mês atual termina no primeiro dia do mês seguinte. |
| `Dashboard` | Modelo de leitura | Contém período, total mensal e até dez resumos recentes. Não é entidade nem tabela de totais. |
| `RelatorioPorCategoria` | Modelo de leitura | Contém período, total e itens com categoria, total e percentual. Não é entidade persistida. |

`DespesaResumo` e `ItemCategoria` são estruturas de resposta, sem identidade ou ciclo de vida independente.

## 6. Serviços de domínio e de aplicação

### 6.1 Serviço de domínio

`ResumoFinanceiro` é o único serviço de domínio identificado. Ele é puro e:

- totaliza valores de `Dinheiro` com aritmética exata;
- calcula `parte / total × 100` por categoria;
- devolve zero e listas vazias quando não há despesas;
- não acessa HTTP, banco, e-mail, relógio global ou estado persistente.

### 6.2 Serviços de aplicação

| Serviço | Coordenação |
| --- | --- |
| `AutenticacaoService` | Cadastro, login, logout, solicitação e conclusão da recuperação de senha. |
| `CategoriaService` | Listagem e criação de categorias do proprietário autenticado. |
| `DespesaService` | Validação da categoria própria e persistência de uma despesa válida. |
| `ConsultaFinanceiraService` | Construção do dashboard, relatório e detalhes do mês atual. |

Esses serviços coordenam identidade, transações, relógio, repositórios e domínio. Não são serviços de domínio e não devem concentrar detalhes de HTTP ou SQL.

## 7. Contratos de repositórios

| Contrato | Operações conceituais | Restrições |
| --- | --- | --- |
| `UsuarioRepository` | `buscarPorEmail`, `buscarPorId`, `salvar`, `atualizarSenha` | Hash nunca aparece em DTO público; unicidade também é protegida pelo banco. |
| `CategoriaRepository` | `listarDoUsuario`, `buscarDoUsuario`, `existeNome`, `salvar`, `criarPadroes` | Toda operação aplica `usuarioId`; nome normalizado é único por usuário. |
| `DespesaRepository` | `salvar`, `listarDoUsuarioNoPeriodo` | Valor é persistido em centavos; edição e exclusão não pertencem ao MVP. |
| `SessaoRepository` | `buscarPorTokenHash`, `salvar`, `revogar`, `revogarDoUsuario` | Sessão expirada ou revogada não autoriza caso de uso. |
| `RecuperacaoSenhaRepository` | `salvar`, `buscarPorTokenHash`, `consumirSeValido`, `invalidarDoUsuario` | Consumo condicional e atômico impede reutilização concorrente. |
| `ConsultaFinanceiraRepository` | `resumirMes`, `agruparPorCategoria`, `listarPorCategoria` | Consulta projeções por usuário e período; não persiste uma nova entidade. |

Repository é uma porta do domínio/aplicação. A implementação SQL pertence à infraestrutura definida na [SPEC-002 — Arquitetura](spec-002-arquitetura-meu-controle.md).

## 8. Regras de negócio e invariantes

“Herdada” identifica necessidade já consolidada na Sprint 1. “Decisão” identifica refinamento da Sprint 3 para remover ambiguidades; não significa que o comportamento foi implementado ou testado.

| ID | Regra | Origem / histórias | Garantia esperada |
| --- | --- | --- | --- |
| RN01 | Cadastro exige nome, e-mail e senha. E-mail é único após remoção de espaços externos e conversão para minúsculas. | Herdada e refinada; H1.1. | Cadastro, `UsuarioRepository` e índice único. |
| RN02 | Cada usuário acessa somente suas próprias categorias, despesas e consultas. `usuarioId` vem da sessão validada, nunca do corpo do cliente. | Herdada e refinada; todas. | Middleware, services e filtros dos repositories. |
| RN03 | Despesa exige valor maior que zero, em BRL e com até duas casas decimais. Precisão excedente não é arredondada silenciosamente; totais usam aritmética exata. | Herdada e refinada; H2.1, H4.1, H5.1. | `Dinheiro`, `Despesa` e restrição no banco. |
| RN04 | Cada despesa possui categoria existente e do mesmo proprietário. Categoria de outra conta é recusada mesmo com UUID conhecido. | Herdada e refinada; H2.1, H3.1. | `DespesaService` e chave estrangeira composta. |
| RN05 | Data é civil, válida, sugerida como hoje e não futura; datas passadas são permitidas. Descrição é opcional e tem até 255 caracteres. | Herdada e refinada; H2.1. | `Despesa` e relógio injetado no caso de uso. |
| RN06 | Categoria tem de 1 a 60 caracteres após trim. O nome normalizado por trim e minúsculas é único por usuário; acentos são preservados. | Herdada e refinada; H3.1. | `Categoria`, `CategoriaService` e índice único composto. |
| RN07 | Cadastro cria Alimentação, Transporte e Lazer como categorias padrão pertencentes ao usuário. Não há catálogo global mutável. | Herdada e refinada; H1.1, H2.1. | Transação de cadastro. |
| RN08 | Dashboard soma despesas do mês civil atual e lista as dez mais recentes, por data decrescente e ID como desempate determinístico. | Herdada e refinada; H4.1. | `ConsultaFinanceiraService` e consultas por período. |
| RN09 | Relatório agrupa despesas por categoria no mesmo mês. Seu total é igual à soma dos grupos e ao dashboard; percentual é `totalCategoria / totalMes × 100`. | Herdada e refinada; H5.1. | Consulta financeira e `ResumoFinanceiro`. |
| RN10 | Sem despesas, total é zero e listas são vazias. Não há divisão por zero; percentuais exibidos com duas casas podem somar 99,99% ou 100,01%. | Decisão; H4.1, H5.1. | `ResumoFinanceiro` e frontend. |
| RN11 | Sessão exige credenciais corretas, expira em 24 horas, pode ser revogada no logout e deixa de valer após redefinição da senha. | Herdada e refinada; H1.2, H1.3. | `AutenticacaoService`, `Sessao` e middleware. |
| RN12 | Recuperação usa token aleatório de uso único, válido por 30 minutos. Redefinir consome o token, altera a senha e revoga sessões e outros tokens pendentes na mesma transação. | Herdada e refinada; H1.3. | `RecuperacaoSenha`, `AutenticacaoService` e atualização condicional. |
| RN13 | Mês atual e “hoje” usam `America/Sao_Paulo`; o período vai do primeiro dia ao primeiro dia do mês seguinte, exclusivo. Instantes de segurança ficam em UTC. | Decisão; H2.1, H4.1, H5.1. | Relógio e `Periodo`. |

Nome de usuário tem de 1 a 100 caracteres após trim; e-mail deve ser válido e ter até 254 caracteres. A senha aceita espaços, tem de 12 a 128 caracteres e não exige composição artificial. Esses limites devem ser detalhados nos contratos funcionais antes da implementação.

## 9. Consistência e transações

- O cadastro de `Usuario` e suas categorias padrão é atômico.
- A redefinição consome o token, altera a senha, revoga sessões e invalida outros tokens na mesma transação.
- `Usuario.emailNormalizado` é único.
- `(Categoria.usuarioId, Categoria.nomeNormalizado)` é único.
- `Despesa.valorCentavos` possui `CHECK > 0`.
- A FK de `Despesa (categoriaId, usuarioId)` referencia `Categoria (id, usuarioId)`.
- Dashboard total e lista recente usam o mesmo snapshot de leitura.
- Totais não são mantidos em tabelas paralelas; são calculados a partir das despesas persistidas.
- Datas futuras são verificadas no domínio com relógio controlado, não por restrição variável do banco.

## 10. Revisão da modelagem da Sprint 2

| Elemento da Sprint 2 | Revisão na Sprint 3 | Justificativa |
| --- | --- | --- |
| `Usuario`, `Categoria`, `Despesa`, `Sessao` e `RecuperacaoSenha` | Mantidos como entidades, agora raízes de agregados independentes. | Evita carregar grafos completos e permite ciclos de vida próprios. |
| Associação `Usuario`–`Categoria` e `Usuario`–`Despesa` | Mantida como propriedade por `usuarioId`, sem composição do agregado. | A existência do proprietário não exige carregar todo o histórico. |
| `Dinheiro` | Consolidado como objeto de valor em centavos e BRL. | Elimina imprecisão decimal e torna explícitas soma e positividade. |
| `Periodo` | Consolidado como objeto de valor com fim exclusivo. | Evita sobreposição e ambiguidade nos limites mensais. |
| `Dashboard` e `RelatorioPorCategoria` | Mantidos como modelos de leitura, não entidades persistidas. | Evita duas fontes para o mesmo total. |
| Cálculos de total e percentual | Extraídos para `ResumoFinanceiro`. | Compartilha regra pura sem acoplar HTTP, banco ou interface. |
| `AutenticacaoService` | Mantido como serviço de aplicação. | Coordena dependências externas; não representa regra pura do domínio. |
| Categorias padrão e personalizadas | Mantidas na mesma entidade, diferenciadas por origem. | Não há comportamento polimórfico que justifique herança. |

Não foram adicionadas `Receita`, `ContaBancaria`, `Investimento` ou `MetaOrcamento`, pois não existem histórias do MVP que sustentem essas entidades.

## 11. Decisões e justificativas de modelagem

- **Um contexto delimitado:** o escopo e o volume não justificam contextos distribuídos ou microsserviços.
- **Raízes independentes e referências por ID:** reduz acoplamento e evita carregar coleções potencialmente grandes.
- **Objetos de valor para dinheiro e período:** concentra invariantes e elimina representações ambíguas.
- **Sem herança para categorias:** origem é dado; não existem comportamentos substituíveis distintos.
- **Modelos de leitura calculados:** dashboard e relatório derivam dos registros e não mantêm totais duplicados.
- **Serviço de domínio puro:** `ResumoFinanceiro` concentra apenas cálculos que não pertencem naturalmente a uma entidade.
- **Transações locais:** cadastro e recuperação exigem atomicidade e cabem no monólito modular proposto.

## 12. Diagrama de domínio

```mermaid
classDiagram
direction LR
class Usuario {
  <<aggregateRoot>>
  id
  nome
  emailNormalizado
  senhaHash
}
class Categoria {
  <<aggregateRoot>>
  id
  usuarioId
  nome
  nomeNormalizado
  origem
}
class Despesa {
  <<aggregateRoot>>
  id
  usuarioId
  categoriaId
  data
  descricao
}
class Dinheiro {
  <<valueObject>>
  centavos
  moedaBRL
}
class Periodo {
  <<valueObject>>
  inicioInclusivo
  fimExclusivo
}
class Sessao {
  <<aggregateRoot>>
  usuarioId
  tokenHash
  expiraEm
  revogadaEm
}
class RecuperacaoSenha {
  <<aggregateRoot>>
  usuarioId
  tokenHash
  expiraEm
  usadaEm
}
class ResumoFinanceiro {
  <<domainService>>
  totalizar(valores)
  calcularPercentual(parte, total)
}
class Dashboard {
  <<readModel>>
  totalMensal
  recentes
}
class RelatorioPorCategoria {
  <<readModel>>
  total
  itens
}
Usuario "1" -- "0..*" Categoria : proprietario
Usuario "1" -- "0..*" Despesa : proprietario
Categoria "1" -- "0..*" Despesa : referencia por ID
Usuario "1" -- "0..*" Sessao
Usuario "1" -- "0..*" RecuperacaoSenha
Despesa "1" *-- "1" Dinheiro
Dashboard "1" *-- "1" Periodo
RelatorioPorCategoria "1" *-- "1" Periodo
Dashboard ..> ResumoFinanceiro
RelatorioPorCategoria ..> ResumoFinanceiro
ResumoFinanceiro ..> Dinheiro
```

Fonte editável: [diagrama de domínio](../../docs/diagramas/dominio.mmd). O detalhamento analítico permanece na [modelagem da Sprint 3](../../docs/sprint-3/modelagem-dominio.md).

## 13. Cenários verificáveis

| Cenário | Resultado esperado | Regras |
| --- | --- | --- |
| Registrar R$ 12,50 em Alimentação e R$ 7,50 em Transporte no mês. | Total R$ 20,00; percentuais 62,50% e 37,50%. | RN03, RN08, RN09 |
| Tentar registrar despesa com categoria de outra conta. | Operação recusada sem persistência ou exposição de dados. | RN02, RN04 |
| Registrar R$ 0,00, valor negativo ou `1.999`. | Validação recusa e não altera resumos. | RN03 |
| Criar “ Trabalho ” e depois “trabalho” na mesma conta. | Segunda criação conflita; outra conta pode usar o mesmo nome. | RN06 |
| Consultar dashboard e relatório sem despesas. | Total zero, listas vazias e estado informativo. | RN07, RN10 |
| Consultar outubro com despesa em 30 de setembro. | Despesa não compõe o mês atual. | RN08, RN09, RN13 |
| Usar simultaneamente o mesmo token de recuperação. | Somente uma redefinição é confirmada. | RN11, RN12 |

Esses cenários orientam especificações funcionais e testes futuros; não representam resultados executados.

## 14. Rastreabilidade e documentos relacionados

- [SPEC-000 — Visão geral](spec-000-visao-geral-sistema.md).
- [SPEC-002 — Arquitetura do MeuControle](spec-002-arquitetura-meu-controle.md).
- [Análise dos requisitos](../../docs/sprint-1/analise-requisitos.md).
- [Modelagem de classes da Sprint 2](../../docs/sprint-2/modelagem-classes.md).
- [Modelagem do domínio da Sprint 3](../../docs/sprint-3/modelagem-dominio.md).
- [Matriz de rastreabilidade](../../docs/rastreabilidade.md).
- [Casos de teste planejados](../../docs/testes/casos-de-teste.md).
