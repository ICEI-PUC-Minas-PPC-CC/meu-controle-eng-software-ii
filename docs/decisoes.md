# Decisões da baseline e pendências

As decisões abaixo foram propostas nesta entrega a partir dos requisitos anteriores consolidados na Sprint 1. Registram uma direção de continuidade, sem inventar validação pelo professor, pelo autor ou por usuários. Alterações devem atualizar a documentação e a matriz de rastreabilidade antes do código correspondente.

| ID | Decisão | Motivo / consequência | Documento |
| --- | --- | --- | --- |
| D01 | Preservar H1.1–H5.1, incluindo recuperação de senha. | O backlog mais recente explicita sete histórias. | [Sprint 1](sprint-1/analise-requisitos.md) |
| D02 | Limitar consultas ao mês atual; adiar edição/exclusão, filtros livres, comparação e metas. | Resolver divergências preservando a priorização inicial. | [Sprint 1](sprint-1/analise-requisitos.md) |
| D03 | Categorias padrão são cópias por usuário; origem é atributo, sem herança. | Propriedade uniforme e ausência de subclasses com comportamento distinto. | [Classes](sprint-2/modelagem-classes.md) |
| D04 | Cada entidade é raiz própria, com referências por ID. | Registrar despesa sem carregar o histórico inteiro do usuário. | [Domínio](sprint-3/modelagem-dominio.md) |
| D05 | Dinheiro em centavos BRL e período com fim exclusivo. | Evitar imprecisão de soma e sobreposição entre meses. | [Domínio](sprint-3/modelagem-dominio.md) |
| D06 | Dashboard/relatório são modelos de leitura, sem totais persistidos. | Evitar fontes divergentes para o mesmo total. | [Domínio](sprint-3/modelagem-dominio.md) |
| D07 | Monólito modular, API REST, React/TypeScript, Node/Express e PostgreSQL. | Escopo pequeno, transações locais e separação de responsabilidades. | [Arquitetura](sprint-3/arquitetura.md) |
| D08 | Sessão opaca em cookie; recuperação com token de uso único. | Revogação verificável no servidor e recuperação com validade limitada. | [Arquitetura](sprint-3/arquitetura.md) |
| D09 | Documentação Markdown com Mermaid. | Revisão por diff e visualização no GitHub sem editor proprietário. | [README](../README.md) |
| D10 | Sprint 5 implementa somente H2.1 e H4.1. | Entrega uma fatia vertical demonstrável sem declarar o sistema completo. | [SPEC-003](../.agents/spec/spec-003-recorte-mvp-sprint-5.md) |
| D11 | Identidade demo fixa é fornecida no servidor. | Permite exercitar propriedade sem implementar autenticação; uso limitado ao ambiente local. | [SPEC-003](../.agents/spec/spec-003-recorte-mvp-sprint-5.md) |
| D12 | Dinheiro usa string na API e centavos inteiros no domínio/banco. | Evita coerção e arredondamento de ponto flutuante. | [Implementação](sprint-5/implementacao-testes-e-ia.md) |
| D13 | PostgreSQL reforça propriedade com FK composta. | Mantém a invariância mesmo diante de falha em outra camada. | [SPEC-003](../.agents/spec/spec-003-recorte-mvp-sprint-5.md) |
| D14 | Dashboard é recalculado após criação. | Backend segue como fonte única do total e dos recentes. | [Implementação](sprint-5/implementacao-testes-e-ia.md) |

## Pendências para Sprint 4

- Obter o enunciado específico e detalhar contratos por funcionalidade, fluxos alternativos, critérios de aceite e protótipos.
- Revisar a baseline do projeto, especialmente recorte mensal, descrição opcional, data não futura, durações de tokens e categorias padrão. Uma mudança não exige recomeçar o projeto, mas precisa propagar-se às etapas seguintes.
- Fixar versões das dependências, migrações, contratos de paginação/erros, custo de hash, política de tentativas e mecanismo CSRF.
- Definir infraestrutura, serviço de e-mail, política de backup e cenários mensuráveis de RNF01–RNF06.

## Resultado e pendências após a Sprint 5

- H2.1 e H4.1 foram implementadas e verificadas em domínio, aplicação, HTTP, PostgreSQL e interface.
- H1.1–H1.3, criação de categorias em H3.1 e H5.1 continuam pendentes.
- A identidade demo deve ser substituída por sessão real antes de qualquer implantação multiusuário.
- RNF01–RNF06 exigem cenários e medições próprios; a execução funcional não os certifica.

## Repositório e entrega

O destino do projeto é o repositório [meu-controle-eng-software-ii](https://github.com/ICEI-PUC-Minas-PPC-CC/meu-controle-eng-software-ii). A entrega no Canvas deverá utilizar o ZIP baixado da versão publicada no GitHub.
