# Sprint 2 — Modelagem de classes e relacionamentos

## 1. Escopo do modelo

Este modelo parte das classes e histórias revisadas na [Sprint 1](../sprint-1/analise-requisitos.md). Representa o MVP proposto, incluindo colaboradores de autenticação e modelos de leitura. Não é um esquema físico do banco. UUID, Date e DateTime são tipos conceituais; datas de despesa não possuem horário, enquanto validade de sessão usa instantes UTC.

## 2. Diagrama de classes

```mermaid
classDiagram
direction TB
class Usuario {
  +UUID id
  +String nome
  +String emailNormalizado
  -String senhaHash
  +alterarSenha(novoHash)
}
class Categoria {
  +UUID id
  +UUID usuarioId
  +String nome
  +String nomeNormalizado
  +OrigemCategoria origem
  +validarNome()
}
class Despesa {
  +UUID id
  +UUID usuarioId
  +UUID categoriaId
  +Dinheiro valor
  +Date data
  +String descricao
  +validar()
}
class Dinheiro {
  <<valueObject>>
  +Integer centavos
  +String moeda
  +somar(outro) Dinheiro
}
class Periodo {
  <<valueObject>>
  +Date inicioInclusivo
  +Date fimExclusivo
  +contem(data) Boolean
  +mesAtual(hoje) Periodo
}
class Sessao {
  +UUID id
  +UUID usuarioId
  -String tokenHash
  +DateTime expiraEm
  +DateTime revogadaEm
  +estaValida(agora) Boolean
  +revogar(agora)
}
class RecuperacaoSenha {
  +UUID id
  +UUID usuarioId
  -String tokenHash
  +DateTime expiraEm
  +DateTime usadaEm
  +estaValida(agora) Boolean
  +consumir(agora)
}
class AutenticacaoService {
  <<applicationService>>
  +cadastrar(nome, email, senha)
  +entrar(email, senha)
  +sair(sessaoId)
  +solicitarRedefinicao(email)
  +redefinirSenha(token, novaSenha)
}
class ServicoEmail {
  <<interface>>
  +enviarRedefinicao(email, link)
}
class Dashboard {
  <<readModel>>
  +Periodo periodo
  +Dinheiro totalMensal
  +DespesaResumo[] recentes
}
class RelatorioPorCategoria {
  <<readModel>>
  +Periodo periodo
  +Dinheiro total
  +ItemCategoria[] itens
}
Usuario "1" -- "0..*" Categoria : possui
Usuario "1" -- "0..*" Despesa : registra
Categoria "1" -- "0..*" Despesa : classifica
Usuario "1" -- "0..*" Sessao : acessa por
Usuario "1" -- "0..*" RecuperacaoSenha : solicita
Despesa "1" *-- "1" Dinheiro : valor
Dashboard "1" *-- "1" Periodo : intervalo
Dashboard "1" *-- "1" Dinheiro : total
RelatorioPorCategoria "1" *-- "1" Periodo : intervalo
RelatorioPorCategoria "1" *-- "1" Dinheiro : total
Dashboard ..> Despesa : consulta
RelatorioPorCategoria ..> Despesa : agrega
RelatorioPorCategoria ..> Categoria : agrupa por
AutenticacaoService ..> Usuario
AutenticacaoService ..> Sessao
AutenticacaoService ..> RecuperacaoSenha
AutenticacaoService ..> Categoria : inicia padroes
AutenticacaoService ..> ServicoEmail
```

`OrigemCategoria` é uma enumeração com `PADRAO` e `PERSONALIZADA`. `DespesaResumo` e `ItemCategoria` são estruturas de leitura: a primeira contém id, data, descrição, categoria e valor; a segunda contém categoriaId, nome, total e percentual. Não são entidades independentes. `String descricao`, `revogadaEm` e `usadaEm` podem estar ausentes; os demais campos são obrigatórios.

## 3. Relacionamentos e multiplicidades

| Relação | Tipo | Justificativa |
| --- | --- | --- |
| Usuario 1 — 0..* Categoria | Associação | Cada categoria pertence a exatamente um usuário; as categorias padrão são cópias individuais criadas no cadastro. |
| Usuario 1 — 0..* Despesa | Associação | Cada despesa pertence a um usuário; uma conta recém-criada não precisa ter despesas. |
| Categoria 1 — 0..* Despesa | Associação | A despesa tem exatamente uma categoria; uma categoria pode existir sem uso. A categoria deve pertencer ao mesmo usuário. |
| Usuario 1 — 0..* Sessao | Associação | Vários acessos são possíveis; a sessão tem validade e revogação próprias. |
| Usuario 1 — 0..* RecuperacaoSenha | Associação | Uma pessoa pode solicitar recuperação mais de uma vez; cada solicitação possui identidade e uso próprios. |
| Despesa 1 — 1 Dinheiro | Composição por valor | A quantia é parte obrigatória da despesa; não há registro de Dinheiro com identidade independente. |
| Dashboard/Relatorio 1 — 1 Periodo e Dinheiro | Composição por valor | Intervalo e total integram a resposta de leitura; não possuem ciclo de vida persistente próprio. |
| Dashboard/Relatorio → Despesa/Categoria | Dependência | As visões consultam ou agregam registros; não são proprietárias das despesas e não as removem. |
| AutenticacaoService → entidades e ServicoEmail | Dependência | Coordena os casos de uso sem concentrar transporte ou envio de e-mail em Usuario. |

Não se utiliza agregação com losango vazio: “um usuário tem despesas” é suficientemente expresso por associação e propriedade, sem acrescentar uma semântica de ciclo de vida não definida. Não se utiliza herança: não existem subtipos com comportamentos substituíveis no backlog. Categorias padrão e personalizadas diferem pela origem, não por uma hierarquia. Associação, composição, agregação e herança foram avaliadas; apenas as que representam o negócio foram aplicadas.

## 4. Responsabilidade das operações

- `Usuario.alterarSenha` recebe um hash já calculado. Não recebe nem envia e-mail.
- `Categoria.validarNome` rejeita nome vazio e respeita o limite; a consulta de duplicidade depende do serviço e repositório.
- `Despesa.validar` garante valor positivo, data válida e campos coerentes; propriedade da categoria exige consulta no caso de uso.
- `Dinheiro.somar` produz outro valor, sem alterar os operandos. `Periodo.contem` usa início inclusivo e fim exclusivo.
- `Sessao.estaValida` e `RecuperacaoSenha.estaValida` recebem o instante atual, permitindo verificar expiração sem relógio global escondido.
- `AutenticacaoService` coordena os casos de uso de H1.1–H1.3. Hash, persistência, e-mail e relógio serão dependências por interfaces.
- Dashboard e RelatorioPorCategoria não salvam totais nem desenham gráficos. Na Sprint 3, a construção dessas respostas passa a ConsultaFinanceiraService e os cálculos compartilhados a ResumoFinanceiro.

As operações listadas são contratos conceituais: retorno de cadastro/login, formatos de DTOs e erros serão detalhados na Sprint 4.

## 5. Decisões em relação ao diagrama anterior

O modelo de análise anterior associa Usuario, Categoria, Despesa e SessaoAutenticada e faz Dashboard e Relatorio dependerem das despesas. Essas relações foram preservadas e suas multiplicidades, explicitadas.

As responsabilidades `criarConta`, `autenticar` e `recuperarSenha`, antes em Usuario, passaram ao serviço de aplicação. Essa separação impede que a entidade precise conhecer banco, e-mail ou protocolo HTTP. A sessão foi unificada sob o nome Sessao; “SistemaDeSessão” descrevia também o gerenciamento, agora compartilhado por middleware e AutenticacaoService.

O valor decimal genérico foi refinado para Dinheiro; o período textual, para Periodo. RecuperacaoSenha tornou o token do CRC explícito. O diagrama da [Sprint 3](../sprint-3/modelagem-dominio.md) mantém essas relações e identifica fronteiras de agregados e invariantes.
