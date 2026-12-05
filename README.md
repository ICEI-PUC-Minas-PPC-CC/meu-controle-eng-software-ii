# MeuControle — finanças pessoais

Projeto individual de Lucas Sampaio, do curso de Ciência da Computação da PUC Minas, desenvolvido na disciplina de Engenharia de Software II. O MeuControle é um sistema web simples para registrar despesas e compreender os gastos por categoria.

## Entregas de Engenharia de Software II

| Sprint | Entrega | Diagramas |
| --- | --- | --- |
| 1 — Análise dos requisitos | [Histórias revisadas, classes, responsabilidades e rastreabilidade](docs/sprint-1/analise-requisitos.md) | Não se aplica |
| 2 — Classes e relacionamentos | [Modelo de classes, relacionamentos e justificativas](docs/sprint-2/modelagem-classes.md) | Diagrama visível no documento; [fonte Mermaid](docs/diagramas/classes.mmd) |
| 3 — Domínio | [DDD, agregados, objetos de valor e regras de negócio](docs/sprint-3/modelagem-dominio.md) | Diagrama visível no documento; [fonte Mermaid](docs/diagramas/dominio.mmd) |
| 3 — Arquitetura | [Componentes, comunicação REST e decisões](docs/sprint-3/arquitetura.md) | Diagramas visíveis no documento; fontes de [arquitetura](docs/diagramas/arquitetura.mmd) e [sequência](docs/diagramas/registro-despesa.mmd) |
| Testes — Planejamento | [Casos de teste funcionais e de regras de negócio](docs/testes/casos-de-teste.md) | 13 casos positivos, negativos e de valores-limite; execução pendente do MVP |

Consulte também o [glossário do negócio](GLOSSARY.md), a [matriz de continuidade entre as sprints](docs/rastreabilidade.md) e o [registro das decisões e pendências](docs/decisoes.md).

## Organização DDD e SDD

A documentação de DDD e SDD está organizada na raiz do repositório:

```text
.agents/
├── documentos-dominio/
│   └── dominio-problema.md
├── spec/
│   ├── spec-000-visao-geral-sistema.md
│   ├── spec-001-modelagem-dominio.md
│   └── spec-002-arquitetura-meu-controle.md
├── skill/
│   └── leia-me.txt
└── guardrails/
    └── leia-me.txt
```

Os documentos apresentam contexto, personas, objetivos, regras, limites, visão geral, modelagem do domínio e arquitetura. Os arquivos `leia-me.txt` mantêm os diretórios de uso futuro versionáveis. Os nomes dos novos arquivos e diretórios seguem kebab-case.

- [Domínio do problema](.agents/documentos-dominio/dominio-problema.md).
- [Visão geral do sistema](.agents/spec/spec-000-visao-geral-sistema.md).
- [Modelagem do domínio](.agents/spec/spec-001-modelagem-dominio.md).
- [Arquitetura do MeuControle](.agents/spec/spec-002-arquitetura-meu-controle.md).
- [Reserva de skills](.agents/skill/leia-me.txt) e [reserva de guardrails](.agents/guardrails/leia-me.txt).

## Escopo e situação

Esta entrega cobre as **Sprints 1, 2 e 3**, cujas atividades foram fornecidas. Os documentos descrevem o sistema a construir; não representam um MVP já implementado. Os enunciados específicos das Sprints 4 e 5 ainda não foram fornecidos. A matriz de continuidade orienta a especificação e a implementação futuras, sem declarar essas entregas concluídas.

O MVP modelado contempla cadastro, login, recuperação de senha por e-mail, registro de despesa, categorias padrão e personalizadas, dashboard mensal e relatório por categoria do mês atual. Edição/exclusão de despesas, filtros livres, comparação entre meses e metas de orçamento ficam para evolução. As decisões de escopo estão justificadas na análise da Sprint 1.

## Base de requisitos

As histórias de usuário, os conceitos do negócio e os requisitos não funcionais estão consolidados na [análise da Sprint 1](docs/sprint-1/analise-requisitos.md). Os identificadores das histórias foram mantidos para permitir a continuidade entre as sprints. Refinamentos do modelo estão sinalizados como decisões desta entrega.

## Leitura e manutenção

Os documentos são Markdown e os diagramas usam blocos `mermaid`, renderizados pelo GitHub. Cada diagrama também possui uma fonte `.mmd` editável. Ao alterar uma fonte, atualize o bloco correspondente no documento para manter as duas representações iguais.

Execute `python3 scripts/verificar_documentacao.py` para verificar as três specs e os oito itens da atividade, links locais, histórias e regras rastreadas e sincronização dos diagramas. Isso verifica a integridade documental; não substitui a revisão das regras pelo autor.

Repositório do projeto: [meu-controle-eng-software-ii](https://github.com/ICEI-PUC-Minas-PPC-CC/meu-controle-eng-software-ii).
