# MeuControle — finanças pessoais

Projeto individual de Lucas Sampaio, do curso de Ciência da Computação da PUC Minas, desenvolvido na disciplina de Engenharia de Software II. O MeuControle é um sistema web simples para registrar despesas e compreender os gastos por categoria.

## Entregas de Engenharia de Software II

| Sprint | Entrega | Diagramas |
| --- | --- | --- |
| 1 — Análise dos requisitos | [Histórias revisadas, classes, responsabilidades e rastreabilidade](docs/sprint-1/analise-requisitos.md) | Não se aplica |
| 2 — Classes e relacionamentos | [Modelo de classes, relacionamentos e justificativas](docs/sprint-2/modelagem-classes.md) | Diagrama visível no documento; [fonte Mermaid](docs/diagramas/classes.mmd) |
| 3 — Domínio | [DDD, agregados, objetos de valor e regras de negócio](docs/sprint-3/modelagem-dominio.md) | Diagrama visível no documento; [fonte Mermaid](docs/diagramas/dominio.mmd) |
| 3 — Arquitetura | [Componentes, comunicação REST e decisões](docs/sprint-3/arquitetura.md) | Diagramas visíveis no documento; fontes de [arquitetura](docs/diagramas/arquitetura.mmd) e [sequência](docs/diagramas/registro-despesa.mmd) |
| Testes — Planejamento e execução | [Casos de teste funcionais e de regras de negócio](docs/testes/casos-de-teste.md) | 13 casos documentados; seis executados no recorte da Sprint 5 |
| 5 — MVP funcional | [Implementação, testes e uso de IA](docs/sprint-5/implementacao-testes-e-ia.md) | Registro de despesa + dashboard mensal; [evidências](docs/sprint-5/evidencias/testes.md) |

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
│   ├── spec-002-arquitetura-meu-controle.md
│   └── spec-003-recorte-mvp-sprint-5.md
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
- [Recorte executável da Sprint 5](.agents/spec/spec-003-recorte-mvp-sprint-5.md).
- [Reserva de skills](.agents/skill/leia-me.txt) e [reserva de guardrails](.agents/guardrails/leia-me.txt).

## Executar o MVP da Sprint 5

Pré-requisitos para executar a aplicação: Docker com Compose. Para executar banco, backend e frontend a partir da raiz:

```bash
docker compose up --build
```

Abra `http://localhost:5173`. A API também fica disponível diretamente em `http://localhost:3000`, embora o frontend use o proxy `/api`. O ambiente cria um usuário demo e as categorias `Alimentação`, `Transporte` e `Lazer`.

Para executar a verificação no host, também são necessários Node.js 22, npm e Python 3. Em um clone novo, instale as dependências e suba o banco **descartável** de testes na porta 5433:

```bash
npm ci
docker compose --profile test up -d db-test
TEST_DATABASE_URL=postgres://meucontrole:meucontrole@localhost:5433/meucontrole_test \
  ./scripts/verificar_sprint5.sh
```

O teste recusa bancos cujo nome não termine em `_test`, porque recria o schema. Assim, a verificação não apaga as despesas do banco `meucontrole` usado pela demonstração. Sem `TEST_DATABASE_URL`, o mesmo script executa documentação, testes unitários/HTTP/interface, typecheck e builds, informando que a integração foi ignorada.

Para desenvolvimento fora dos contêineres, depois de `npm ci` e `docker compose up -d db`, use dois terminais:

```bash
DATABASE_URL=postgres://meucontrole:meucontrole@localhost:5432/meucontrole \
  npm run dev -w backend
VITE_API_PROXY_TARGET=http://localhost:3000 npm run dev -w frontend
```

Para apagar o banco local e recriar o ambiente demo do zero, use `docker compose down -v` e depois `docker compose up --build`. Esse comando remove somente o volume Compose `meucontrole-db`; todas as despesas locais serão perdidas.

## Escopo e situação

As Sprints 1–3 preservam a baseline do produto. Na Sprint 5, o recorte H2.1/H4.1 foi implementado como MVP: registro manual de despesa, categorias padrão e dashboard do mês corrente. O fluxo usa React → Express → PostgreSQL e pode ser reproduzido com Docker Compose.

O escopo completo modelado também contempla cadastro, login, recuperação de senha, categorias personalizadas e relatório por categoria, mas essas partes **não estão implementadas**. O ambiente atual usa identidade demo fixa, HTTP local e não deve ser tratado como pronto para produção. Edição/exclusão, filtros livres, comparação entre meses e metas seguem como evolução.

## Base de requisitos

As histórias de usuário, os conceitos do negócio e os requisitos não funcionais estão consolidados na [análise da Sprint 1](docs/sprint-1/analise-requisitos.md). Os identificadores das histórias foram mantidos para permitir a continuidade entre as sprints. Refinamentos do modelo estão sinalizados como decisões desta entrega.

## Leitura e manutenção

Os documentos são Markdown e os diagramas usam blocos `mermaid`, renderizados pelo GitHub. Cada diagrama também possui uma fonte `.mmd` editável. Ao alterar uma fonte, atualize o bloco correspondente no documento para manter as duas representações iguais.

Execute `python3 scripts/verificar_documentacao.py` para verificar as specs, os artefatos da Sprint 5, links locais, histórias, regras, casos executados e sincronização dos diagramas. Use `./scripts/verificar_sprint5.sh` para incluir código, testes, typecheck e builds. Isso não substitui a revisão das regras pelo autor.

Repositório do projeto: [meu-controle-eng-software-ii](https://github.com/ICEI-PUC-Minas-PPC-CC/meu-controle-eng-software-ii).
