# Sprint 3 — Modelagem do domínio

## 1. Domínio e linguagem

O domínio é o controle de despesas pessoais registradas manualmente. O núcleo de valor é registrar um gasto e compreender sua distribuição. O [glossário](../../GLOSSARY.md) fixa a linguagem usada nas histórias, classes, consultas e futuras telas.

Adota-se um único contexto delimitado, **Controle de Despesas Pessoais**, com módulos internos de Identidade e Acesso, Categorias, Despesas e Consultas Financeiras. Identidade e acesso são apoio ao negócio; não justificam um serviço distribuído neste MVP. Cada usuário é proprietário de seus registros; não há compartilhamento entre contas.

## 2. Elementos de DDD utilizados

| Elemento | Classificação | Identidade, responsabilidade e fronteira |
| --- | --- | --- |
| Usuario | Entidade e raiz de agregado | Identificado por UUID; mantém nome, e-mail normalizado único e senha em hash. Não contém coleções carregadas de todas as despesas. |
| Categoria | Entidade e raiz de agregado | UUID próprio, usuarioId, nome, nome normalizado e origem. Pode existir sem despesas; não é parte interna do agregado Usuario. |
| Despesa | Entidade e raiz de agregado | UUID próprio, usuarioId, categoriaId, valor, data e descrição opcional. Controla a validade do registro de gasto. |
| Sessao | Entidade e raiz de agregado de apoio | UUID, usuarioId, hash do token, expiração e revogação. Tem ciclo de vida próprio. |
| RecuperacaoSenha | Entidade e raiz de agregado de apoio | UUID, usuarioId, hash do token, expiração e uso. Uma solicitação não é a credencial do usuário. |
| Dinheiro | Objeto de valor imutável | Igualdade por centavos e moeda; BRL no MVP. Não possui id ou tabela. Despesa exige quantia positiva, enquanto um total pode ser zero. |
| Periodo | Objeto de valor imutável | Igualdade pelas datas de início inclusivo e fim exclusivo; início anterior ao fim. Não possui id ou tabela. |
| ResumoFinanceiro | Serviço de domínio puro | Totaliza quantias e calcula a participação por categoria, sem HTTP, banco, e-mail ou estado persistente. |
| Dashboard e RelatorioPorCategoria | Modelos de leitura | Respostas calculadas a partir das despesas; não são raízes de agregado nem tabelas de totais. |
| Repositories | Contratos de persistência | Carregam/salvam agregados e consultam projeções; implementação SQL na infraestrutura. |
| Services de aplicação | Coordenação | Organizam identidade, transação e chamadas ao domínio/repositórios. Não são serviços de domínio. |

As associações entre agregados são por ID. A existência de um proprietário não implica carregar o usuário e todo seu histórico para registrar uma despesa. O cadastro cria Usuario e as categorias iniciais em uma transação local; não se exige consistência eventual, fila ou eventos distribuídos para este volume e escopo.

## 3. Diagrama do domínio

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

O diagrama mostra associações conceituais e objetos de valor. A associação entre raízes não significa inclusão no mesmo agregado. Os modelos de leitura consomem resultados do serviço de cálculo por intermédio do serviço de aplicação.

## 4. Regras de negócio e invariantes

**Origem:** “herdada” significa proveniente dos requisitos anteriores consolidados na Sprint 1; “decisão” significa refinamento proposto nesta entrega para eliminar ambiguidades. Essas decisões compõem a baseline a detalhar na Sprint 4, sem alegar aprovação anterior.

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

## 5. Repositórios e consistência

| Contrato | Operações conceituais | Observações |
| --- | --- | --- |
| UsuarioRepository | buscarPorEmail, buscarPorId, salvar, atualizarSenha | Hash nunca sai em DTO público; unicidade protegida também no banco. |
| CategoriaRepository | listarDoUsuario, buscarDoUsuario, existeNome, salvar, criarPadroes | Todas as consultas operacionais levam usuarioId. |
| DespesaRepository | salvar, listarDoUsuarioNoPeriodo | Valor persistido em centavos; nenhuma atualização/exclusão no MVP. |
| SessaoRepository | buscarPorTokenHash, salvar, revogar, revogarDoUsuario | Sessão inválida/expirada não autoriza caso de uso. |
| RecuperacaoSenhaRepository | salvar, buscarPorTokenHash, consumirSeValido, invalidarDoUsuario | Consumo atômico evita que duas requisições reutilizem o token. |
| ConsultaFinanceiraRepository | resumirMes, agruparPorCategoria, listarPorCategoria | Consulta de projeções por usuário/período; não é repositório de nova entidade. |

O banco terá unicidade de `Usuario.emailNormalizado` e de `(Categoria.usuarioId, Categoria.nomeNormalizado)`, `CHECK valorCentavos > 0` e FK de Despesa `(categoriaId, usuarioId)` para Categoria `(id, usuarioId)`, com índice único de suporte. Referências a Usuario são obrigatórias. Datas futuras são verificadas no domínio com relógio controlado, não por uma restrição variável de banco. Exclusão de usuário/categoria não é funcionalidade do MVP; nenhuma cascata destrutiva é pressuposta.

Cadastro e criação de padrões são atômicos. Redefinição de senha é atômica. Total e recentes do dashboard devem vir do mesmo snapshot de leitura para não se contradizerem durante inclusão concorrente. A gravação de despesa não atualiza tabelas de total: a próxima consulta reflete os dados persistidos. E-mail é enviado após persistir a solicitação; a arquitetura descreve o tratamento da falha externa.

## 6. Cenários para validar o modelo nas próximas sprints

| Cenário | Resultado esperado | Regras |
| --- | --- | --- |
| Ana registra R$ 12,50 em Alimentação e R$ 7,50 em Transporte no mês. | Dashboard: R$ 20,00; relatório: 62,50% e 37,50%. | RN03, RN08, RN09 |
| Bruno tenta registrar gasto com categoria da Ana. | Operação recusada, sem persistência nem divulgação de dados dela. | RN02, RN04 |
| Ana registra R$ 0,00, valor negativo ou 1,999. | Validação recusa; não altera resumos. | RN03 |
| Bruno cria “ Trabalho ” e depois “trabalho”. | Segundo cadastro conflita; outro usuário pode ter nome igual. | RN06 |
| Novo usuário abre o dashboard e o relatório. | Total zero, lista vazia e estado informativo. | RN07, RN10 |
| Há gasto em 30/09 e o mês atual é outubro. | Gasto não entra no dashboard/relatório de outubro. | RN08, RN09, RN13 |
| Duas requisições usam o mesmo token de recuperação simultaneamente. | Apenas uma redefine; sessões anteriores e demais tokens são invalidados. | RN11, RN12 |

Esses cenários são critérios de verificação futuros; não são resultados de testes de um sistema existente.

## 7. Revisão da Sprint 2

Mantêm-se Usuario, Categoria, Despesa, Sessao e RecuperacaoSenha, agora com fronteiras explícitas. Dinheiro e Periodo deixam de ser meros tipos auxiliares e recebem invariantes. Dashboard/Relatorio permanecem respostas de consulta. ResumoFinanceiro extrai cálculos comuns; AutenticacaoService continua sendo serviço de aplicação. Não foram introduzidas classes de Receita, ContaBancaria, Investimento ou MetaOrcamento, pois estão fora da baseline do MVP.
