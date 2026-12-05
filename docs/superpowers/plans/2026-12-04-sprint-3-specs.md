# Sprint 3 Specs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publicar especificações estruturadas de domínio e arquitetura da Sprint 3 em `.agents/spec/`, com referências e validação consistentes.

**Architecture:** Migrar a árvore documental `agents/` para `.agents/` e manter uma única fonte de verdade. Separar a especificação de domínio da especificação de arquitetura, preservando a visão geral e rastreando todas as regras e diagramas existentes.

**Tech Stack:** Markdown, Mermaid, Python 3 e Git.

**Spec:** `docs/superpowers/specs/2026-12-04-sprint-3-specs-design.md`

## Global Constraints

- As specs devem ficar em `.agents/spec/` e usar nomes em kebab-case.
- Não alterar H1.1–H5.1 nem RN01–RN13.
- Não declarar funcionalidades ou testes como implementados.
- Reutilizar ou referenciar os diagramas Mermaid existentes da Sprint 3.
- `python3 scripts/verificar_documentacao.py` deve terminar com código zero.

## Review Focus

- Referências remanescentes a `agents/` devem ser atualizadas para `.agents/`.
- A especificação de domínio deve cobrir entidades, objetos de valor, serviço de domínio, repositórios e revisão da Sprint 2.
- A especificação de arquitetura deve distinguir Controller, Service, Repository e adaptadores sem atribuir regras de negócio ao transporte.
- As rotas REST e códigos HTTP devem permanecer iguais à baseline existente.
- Os diagramas e seus arquivos `.mmd` devem continuar sincronizados e acessíveis por links locais.

---

### Task 1: Migrar a estrutura documental para `.agents/`

**Files:**
- Move: `agents/documentos-dominio/dominio-problema.md` → `.agents/documentos-dominio/dominio-problema.md`
- Move: `agents/skill/leia-me.txt` → `.agents/skill/leia-me.txt`
- Move: `agents/guardrails/leia-me.txt` → `.agents/guardrails/leia-me.txt`
- Move: `agents/spec/spec-000-visao-geral-sistema.md` → `.agents/spec/spec-000-visao-geral-sistema.md`
- Modify: `README.md`
- Modify: `docs/testes/casos-de-teste.md`
- Modify: `scripts/verificar_documentacao.py`

**Interfaces:**
- Consumes: a estrutura `agents/` existente e a exigência de destino da atividade.
- Produces: uma única árvore `.agents/` usada pelas specs e pelos validadores.

- [ ] **Step 1: Mover os arquivos com `git mv`**

Run: `git mv agents .agents`
Expected: `.agents/` contém os cinco arquivos existentes e `agents/` deixa de existir.

- [ ] **Step 2: Atualizar referências externas para `.agents/`**

Atualizar README, casos de teste e verificador sem alterar o conteúdo das regras.

- [ ] **Step 3: Verificar ausência de referências antigas**

Run: `rg -n --hidden --glob '!.git/**' '(?<!\.)agents/' .`
Expected: nenhuma referência operacional à pasta antiga.

### Task 2: Especificar a modelagem do domínio

**Files:**
- Create: `.agents/spec/spec-001-modelagem-dominio.md`
- Modify: `.agents/spec/spec-000-visao-geral-sistema.md`

**Interfaces:**
- Consumes: `docs/sprint-2/modelagem-classes.md`, `docs/sprint-3/modelagem-dominio.md`, `GLOSSARY.md` e `.agents/documentos-dominio/dominio-problema.md`.
- Produces: spec canônica de domínio referenciada pela visão geral e pela arquitetura.

- [ ] **Step 1: Escrever a spec de domínio**

Incluir identificação e conceitos; entidades e objetos de valor; RN01–RN13; ResumoFinanceiro; contratos de repositórios; revisão explícita da Sprint 2; consistência; justificativas; cenários verificáveis; diagrama e referências.

- [ ] **Step 2: Atualizar a visão geral**

Referenciar `spec-001-modelagem-dominio.md` como detalhamento das regras e fronteiras do domínio.

- [ ] **Step 3: Verificar cobertura do domínio**

Run: `for id in RN01 RN02 RN03 RN04 RN05 RN06 RN07 RN08 RN09 RN10 RN11 RN12 RN13; do rg -q "$id" .agents/spec/spec-001-modelagem-dominio.md || exit 1; done`
Expected: código zero.

### Task 3: Revisar e renumerar a especificação de arquitetura

**Files:**
- Move: `.agents/spec/spec-001-arquitetura-meu-controle.md` → `.agents/spec/spec-002-arquitetura-meu-controle.md`
- Modify: `.agents/spec/spec-002-arquitetura-meu-controle.md`
- Modify: `.agents/spec/spec-000-visao-geral-sistema.md`

**Interfaces:**
- Consumes: a spec de domínio da Task 2 e `docs/sprint-3/arquitetura.md`.
- Produces: spec arquitetural com responsabilidades e comunicação compatíveis com o domínio.

- [ ] **Step 1: Renumerar a spec e corrigir referências**

Usar `SPEC-002` no título e atualizar todos os links que apontavam para a antiga SPEC-001 de arquitetura.

- [ ] **Step 2: Completar responsabilidades e comunicação**

Explicitar Controller, Service, Repository, middleware, domínio, infraestrutura, rotas REST, códigos HTTP, transações, segurança e sequência de registro de despesa.

- [ ] **Step 3: Registrar justificativas e diagramas**

Manter a justificativa do monólito modular e referenciar os diagramas de arquitetura e sequência da Sprint 3.

### Task 4: Validar, versionar e publicar

**Files:**
- Modify: `scripts/verificar_documentacao.py`
- Verify: todos os Markdown e `.mmd` afetados.

**Interfaces:**
- Consumes: árvore `.agents/` e specs das Tasks 2 e 3.
- Produces: entrega íntegra e publicada no GitHub.

- [ ] **Step 1: Ampliar o verificador para as três specs**

Validar presença, nomes, oito itens da atividade, H1.1–H5.1, RN01–RN13 e links locais.

- [ ] **Step 2: Executar validações**

Run: `python3 scripts/verificar_documentacao.py`
Expected: código zero e mensagem com três specs verificadas.

Run: `git diff --check`
Expected: nenhuma saída e código zero.

- [ ] **Step 3: Revisar o diff**

Confirmar que não há regra nova, alegação de implementação ou duplicação entre `agents/` e `.agents/`.

- [ ] **Step 4: Criar commit e enviar**

Run: `git add .agents README.md docs scripts`

Run: `git commit -m "docs: estrutura specs da Sprint 3"`

Run: `git push origin main`
Expected: `origin/main` aponta para o novo commit.

